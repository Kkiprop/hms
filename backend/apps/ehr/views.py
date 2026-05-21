from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import HasAnyRole
from apps.appointments.models import Appointment
from apps.billing.models import Invoice, Payment
from apps.ehr.models import (
    Allergy,
    ClinicalNote,
    ClinicalNoteVersion,
    Diagnosis,
    DiagnosisCode,
    EHRDocument,
    EHRAuditLog,
    MedicalHistory,
    Prescription,
)
from apps.ehr.serializers import (
    AllergySerializer,
    ClinicalNoteSerializer,
    DiagnosisCodeSerializer,
    DiagnosisSerializer,
    EHRDocumentSerializer,
    EHRAuditLogSerializer,
    MedicalHistorySerializer,
    PatientJourneyEventSerializer,
    PrescriptionSerializer,
)
from apps.laboratory.models import TestOrder, TestResult
from apps.patients.models import Patient, Visit
from apps.pharmacy.models import PrescriptionDispense


class EHRAuditMixin:
    entity_type = None

    def _log_action(self, instance, action):
        patient = getattr(instance, "patient", None)
        if patient is None and hasattr(instance, "visit") and instance.visit:
            patient = instance.visit.patient
        if patient:
            EHRAuditLog.objects.create(
                patient=patient,
                actor=self.request.user,
                entity_type=self.entity_type or instance.__class__.__name__,
                entity_id=instance.pk,
                action=action,
                payload={"id": instance.pk},
            )

    def perform_create(self, serializer):
        instance = serializer.save(created_by=self.request.user, updated_by=self.request.user)
        self._log_action(instance, "created")

    def perform_update(self, serializer):
        existing = self.get_object()
        if isinstance(existing, ClinicalNote):
            ClinicalNoteVersion.objects.create(
                note=existing,
                revision=existing.revision,
                content=existing.content,
                changed_by=self.request.user,
                created_by=self.request.user,
                updated_by=self.request.user,
            )
            serializer.save(updated_by=self.request.user, revision=existing.revision + 1)
            self._log_action(existing, "updated")
            return
        instance = serializer.save(updated_by=self.request.user)
        self._log_action(instance, "updated")

    def perform_destroy(self, instance):
        self._log_action(instance, "deleted")
        instance.delete()


class DiagnosisCodeViewSet(EHRAuditMixin, viewsets.ModelViewSet):
    queryset = DiagnosisCode.objects.all()
    serializer_class = DiagnosisCodeSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor"]
    search_fields = ["code", "title"]


class MedicalHistoryViewSet(EHRAuditMixin, viewsets.ModelViewSet):
    queryset = MedicalHistory.objects.select_related("patient").all()
    serializer_class = MedicalHistorySerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse"]
    filterset_fields = ["patient", "is_chronic"]


class AllergyViewSet(EHRAuditMixin, viewsets.ModelViewSet):
    queryset = Allergy.objects.select_related("patient").all()
    serializer_class = AllergySerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse"]
    filterset_fields = ["patient", "severity", "is_active"]


class DiagnosisViewSet(EHRAuditMixin, viewsets.ModelViewSet):
    queryset = Diagnosis.objects.select_related("patient", "visit", "diagnosis_code").all()
    serializer_class = DiagnosisSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor"]
    filterset_fields = ["patient", "visit", "is_primary"]


class ClinicalNoteViewSet(EHRAuditMixin, viewsets.ModelViewSet):
    queryset = ClinicalNote.objects.select_related("patient", "visit", "authored_by").prefetch_related("versions").all()
    serializer_class = ClinicalNoteSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse"]
    filterset_fields = ["patient", "visit", "authored_by"]


class PrescriptionViewSet(EHRAuditMixin, viewsets.ModelViewSet):
    queryset = Prescription.objects.select_related("patient", "visit", "prescribed_by", "drug").all()
    serializer_class = PrescriptionSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "pharmacist"]
    filterset_fields = ["patient", "visit", "status", "drug"]


class EHRDocumentViewSet(EHRAuditMixin, viewsets.ModelViewSet):
    queryset = EHRDocument.objects.select_related("patient", "visit", "uploaded_by").all()
    serializer_class = EHRDocumentSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse", "lab_technician"]
    filterset_fields = ["patient", "visit", "document_type"]


class EHRAuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = EHRAuditLog.objects.select_related("patient", "actor").all()
    serializer_class = EHRAuditLogSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor"]
    filterset_fields = ["patient", "entity_type", "action"]


class PatientJourneyViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse", "receptionist", "lab_technician", "pharmacist"]

    def list(self, request):
        patient_id = request.query_params.get("patient_id", "").strip()
        if not patient_id:
            return Response({"detail": "patient_id query parameter is required."}, status=status.HTTP_400_BAD_REQUEST)

        patient = Patient.objects.alive().filter(patient_id__iexact=patient_id).first()
        if not patient:
            return Response({"detail": "Patient not found."}, status=status.HTTP_404_NOT_FOUND)

        events = [
            {
                "source": "registration",
                "event_type": "patient_registered",
                "title": "Patient registered",
                "summary": "Patient identifier assigned during registration.",
                "occurred_at": patient.created_at,
                "visit_id": None,
                "actor": self._display_actor(patient.created_by),
                "metadata": {"patient_id": patient.patient_id},
            }
        ]

        events.extend(
            self._build_events(
                Visit.objects.filter(patient=patient).select_related("attending_doctor", "created_by"),
                source="visit",
                event_type="visit",
                title_builder=lambda visit: f"{visit.get_visit_type_display()} visit",
                summary_builder=lambda visit: visit.chief_complaint,
                occurred_at_builder=lambda visit: visit.admitted_at or visit.created_at,
                visit_id_builder=lambda visit: visit.id,
                actor_builder=lambda visit: self._display_actor(visit.attending_doctor or visit.created_by),
                metadata_builder=lambda visit: {"status": visit.status, "vitals": visit.vitals},
            )
        )

        events.extend(
            self._build_events(
                Appointment.objects.filter(patient=patient).select_related("doctor", "visit"),
                source="appointments",
                event_type="appointment",
                title_builder=lambda appointment: "Appointment scheduled",
                summary_builder=lambda appointment: appointment.reason,
                occurred_at_builder=lambda appointment: appointment.created_at,
                visit_id_builder=lambda appointment: appointment.visit_id,
                actor_builder=lambda appointment: self._display_actor(appointment.doctor),
                metadata_builder=lambda appointment: {
                    "status": appointment.status,
                    "scheduled_date": appointment.scheduled_date.isoformat(),
                    "scheduled_time": appointment.scheduled_time.isoformat(),
                    "queue_number": appointment.queue_number,
                },
            )
        )

        events.extend(
            self._build_events(
                Diagnosis.objects.filter(patient=patient).select_related("diagnosis_code", "visit", "created_by"),
                source="ehr",
                event_type="diagnosis",
                title_builder=lambda diagnosis: diagnosis.title,
                summary_builder=lambda diagnosis: diagnosis.notes,
                occurred_at_builder=lambda diagnosis: diagnosis.created_at,
                visit_id_builder=lambda diagnosis: diagnosis.visit_id,
                actor_builder=lambda diagnosis: self._display_actor(diagnosis.created_by),
                metadata_builder=lambda diagnosis: {
                    "code": diagnosis.diagnosis_code.code if diagnosis.diagnosis_code else None,
                    "is_primary": diagnosis.is_primary,
                },
            )
        )

        events.extend(
            self._build_events(
                ClinicalNote.objects.filter(patient=patient).select_related("visit", "authored_by"),
                source="ehr",
                event_type="clinical_note",
                title_builder=lambda note: note.title,
                summary_builder=lambda note: note.content,
                occurred_at_builder=lambda note: note.created_at,
                visit_id_builder=lambda note: note.visit_id,
                actor_builder=lambda note: self._display_actor(note.authored_by),
                metadata_builder=lambda note: {"revision": note.revision},
            )
        )

        events.extend(
            self._build_events(
                Prescription.objects.filter(patient=patient).select_related("visit", "prescribed_by", "drug"),
                source="pharmacy",
                event_type="prescription",
                title_builder=lambda prescription: f"Prescription: {prescription.medication_name}",
                summary_builder=lambda prescription: prescription.instructions,
                occurred_at_builder=lambda prescription: prescription.created_at,
                visit_id_builder=lambda prescription: prescription.visit_id,
                actor_builder=lambda prescription: self._display_actor(prescription.prescribed_by),
                metadata_builder=lambda prescription: {
                    "dosage": prescription.dosage,
                    "frequency": prescription.frequency,
                    "duration_days": prescription.duration_days,
                    "status": prescription.status,
                },
            )
        )

        events.extend(
            self._build_events(
                PrescriptionDispense.objects.filter(prescription__patient=patient).select_related("prescription", "drug", "dispensed_by"),
                source="pharmacy",
                event_type="dispense",
                title_builder=lambda dispense: f"Drug dispensed: {dispense.drug.name}",
                summary_builder=lambda dispense: dispense.instructions,
                occurred_at_builder=lambda dispense: dispense.created_at,
                visit_id_builder=lambda dispense: dispense.prescription.visit_id,
                actor_builder=lambda dispense: self._display_actor(dispense.dispensed_by),
                metadata_builder=lambda dispense: {
                    "quantity": dispense.quantity_dispensed,
                    "status": dispense.status,
                },
            )
        )

        events.extend(
            self._build_events(
                TestOrder.objects.filter(patient=patient).select_related("visit", "ordered_by", "test"),
                source="laboratory",
                event_type="lab_order",
                title_builder=lambda order: f"Lab ordered: {order.test.name}",
                summary_builder=lambda order: order.clinical_notes,
                occurred_at_builder=lambda order: order.created_at,
                visit_id_builder=lambda order: order.visit_id,
                actor_builder=lambda order: self._display_actor(order.ordered_by),
                metadata_builder=lambda order: {"status": order.status, "test_code": order.test.code},
            )
        )

        events.extend(
            self._build_events(
                TestResult.objects.filter(order__patient=patient).select_related("order", "order__test", "reviewed_by"),
                source="laboratory",
                event_type="lab_result",
                title_builder=lambda result: f"Lab result: {result.order.test.name}",
                summary_builder=lambda result: result.summary,
                occurred_at_builder=lambda result: result.verified_at or result.created_at,
                visit_id_builder=lambda result: result.order.visit_id,
                actor_builder=lambda result: self._display_actor(result.reviewed_by),
                metadata_builder=lambda result: {"verified_at": result.verified_at.isoformat() if result.verified_at else None},
            )
        )

        events.extend(
            self._build_events(
                Invoice.objects.filter(patient=patient).select_related("visit", "created_by"),
                source="billing",
                event_type="invoice",
                title_builder=lambda invoice: f"Invoice issued: {invoice.invoice_number}",
                summary_builder=lambda invoice: f"Status: {invoice.status}",
                occurred_at_builder=lambda invoice: invoice.created_at,
                visit_id_builder=lambda invoice: invoice.visit_id,
                actor_builder=lambda invoice: self._display_actor(invoice.created_by),
                metadata_builder=lambda invoice: {
                    "status": invoice.status,
                    "total_amount": str(invoice.total_amount),
                },
            )
        )

        events.extend(
            self._build_events(
                Payment.objects.filter(invoice__patient=patient).select_related("invoice", "created_by"),
                source="billing",
                event_type="payment",
                title_builder=lambda payment: f"Payment received for {payment.invoice.invoice_number}",
                summary_builder=lambda payment: f"Method: {payment.method}",
                occurred_at_builder=lambda payment: payment.paid_at,
                visit_id_builder=lambda payment: payment.invoice.visit_id,
                actor_builder=lambda payment: self._display_actor(payment.created_by),
                metadata_builder=lambda payment: {
                    "amount": str(payment.amount),
                    "reference": payment.reference,
                },
            )
        )

        events.extend(
            self._build_events(
                EHRDocument.objects.filter(patient=patient).select_related("visit", "uploaded_by"),
                source="documents",
                event_type="document",
                title_builder=lambda document: document.document_type,
                summary_builder=lambda document: document.description,
                occurred_at_builder=lambda document: document.created_at,
                visit_id_builder=lambda document: document.visit_id,
                actor_builder=lambda document: self._display_actor(document.uploaded_by),
                metadata_builder=lambda document: {"file": document.file.name},
            )
        )

        events.sort(key=lambda event: event["occurred_at"], reverse=True)
        serializer = PatientJourneyEventSerializer(events, many=True)
        return Response({"patient_id": patient.patient_id, "journey": serializer.data})

    def _build_events(
        self,
        queryset,
        *,
        source,
        event_type,
        title_builder,
        summary_builder,
        occurred_at_builder,
        visit_id_builder,
        actor_builder,
        metadata_builder,
    ):
        events = []
        for instance in queryset:
            events.append(
                {
                    "source": source,
                    "event_type": event_type,
                    "title": title_builder(instance),
                    "summary": summary_builder(instance) or "",
                    "occurred_at": occurred_at_builder(instance),
                    "visit_id": visit_id_builder(instance),
                    "actor": actor_builder(instance),
                    "metadata": metadata_builder(instance),
                }
            )
        return events

    def _display_actor(self, user):
        if not user:
            return None
        full_name = user.get_full_name().strip()
        return full_name or user.email
