from rest_framework import serializers

from apps.patients.models import Patient, Visit


class VisitSerializer(serializers.ModelSerializer):
    attending_doctor_name = serializers.CharField(source="attending_doctor.get_full_name", read_only=True)

    class Meta:
        model = Visit
        fields = "__all__"
        read_only_fields = ["created_at", "updated_at", "created_by", "updated_by"]


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = "__all__"
        read_only_fields = ["patient_id", "created_at", "updated_at", "created_by", "updated_by", "is_deleted", "deleted_at"]


class PatientDetailSerializer(PatientSerializer):
    visits = VisitSerializer(many=True, read_only=True)

    class Meta(PatientSerializer.Meta):
        fields = PatientSerializer.Meta.fields


class DepartmentVisitSnapshotSerializer(serializers.ModelSerializer):
    class Meta:
        model = Visit
        fields = ["id", "visit_type", "status", "chief_complaint", "admitted_at", "discharged_at", "created_at"]


class DepartmentPatientSerializer(serializers.ModelSerializer):
    active_visit = serializers.SerializerMethodField()
    history_counts = serializers.SerializerMethodField()

    class Meta:
        model = Patient
        fields = [
            "id",
            "patient_id",
            "date_of_birth",
            "gender",
            "blood_group",
            "created_at",
            "active_visit",
            "history_counts",
        ]

    def get_active_visit(self, obj):
        visit = obj.visits.filter(status=Visit.Status.OPEN).order_by("-created_at").first()
        if not visit:
            return None
        return DepartmentVisitSnapshotSerializer(visit).data

    def get_history_counts(self, obj):
        return {
            "visits": obj.visits.count(),
            "appointments": obj.appointments.count(),
            "diagnoses": obj.diagnoses.count(),
            "notes": obj.clinical_notes.count(),
            "prescriptions": obj.prescriptions.count(),
            "lab_orders": obj.lab_orders.count(),
            "documents": obj.ehr_documents.count(),
        }
