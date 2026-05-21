from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.ehr.views import (
    AllergyViewSet,
    ClinicalNoteViewSet,
    DiagnosisCodeViewSet,
    DiagnosisViewSet,
    EHRDocumentViewSet,
    EHRAuditLogViewSet,
    MedicalHistoryViewSet,
    PatientJourneyViewSet,
    PrescriptionViewSet,
)

router = DefaultRouter()
router.register("codes", DiagnosisCodeViewSet, basename="diagnosis-code")
router.register("history", MedicalHistoryViewSet, basename="medical-history")
router.register("allergies", AllergyViewSet, basename="allergy")
router.register("diagnoses", DiagnosisViewSet, basename="diagnosis")
router.register("notes", ClinicalNoteViewSet, basename="clinical-note")
router.register("prescriptions", PrescriptionViewSet, basename="prescription")
router.register("documents", EHRDocumentViewSet, basename="ehr-document")
router.register("audit-logs", EHRAuditLogViewSet, basename="ehr-audit-log")
router.register("journey", PatientJourneyViewSet, basename="patient-journey")

urlpatterns = [path("", include(router.urls))]
