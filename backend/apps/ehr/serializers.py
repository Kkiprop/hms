from rest_framework import serializers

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


class DiagnosisCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiagnosisCode
        fields = "__all__"


class MedicalHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MedicalHistory
        fields = "__all__"


class AllergySerializer(serializers.ModelSerializer):
    class Meta:
        model = Allergy
        fields = "__all__"


class DiagnosisSerializer(serializers.ModelSerializer):
    class Meta:
        model = Diagnosis
        fields = "__all__"


class ClinicalNoteVersionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClinicalNoteVersion
        fields = "__all__"


class ClinicalNoteSerializer(serializers.ModelSerializer):
    versions = ClinicalNoteVersionSerializer(many=True, read_only=True)

    class Meta:
        model = ClinicalNote
        fields = "__all__"


class PrescriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prescription
        fields = "__all__"


class EHRDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = EHRDocument
        fields = "__all__"


class EHRAuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = EHRAuditLog
        fields = "__all__"


class PatientJourneyEventSerializer(serializers.Serializer):
    source = serializers.CharField()
    event_type = serializers.CharField()
    title = serializers.CharField()
    summary = serializers.CharField(allow_blank=True)
    occurred_at = serializers.DateTimeField()
    visit_id = serializers.IntegerField(allow_null=True)
    actor = serializers.CharField(allow_blank=True, allow_null=True)
    metadata = serializers.JSONField()
