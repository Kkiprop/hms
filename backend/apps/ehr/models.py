from django.conf import settings
from django.db import models

from apps.common.models import AuditFieldsModel


class DiagnosisCode(AuditFieldsModel):
    code = models.CharField(max_length=30, unique=True)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["code"]

    def __str__(self):
        return f"{self.code} - {self.title}"


class MedicalHistory(AuditFieldsModel):
    patient = models.ForeignKey("patients.Patient", related_name="medical_history", on_delete=models.CASCADE)
    condition_name = models.CharField(max_length=150)
    details = models.TextField(blank=True)
    onset_date = models.DateField(null=True, blank=True)
    resolved_date = models.DateField(null=True, blank=True)
    is_chronic = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Medical history"
        verbose_name_plural = "Medical histories"


class Allergy(AuditFieldsModel):
    class Severity(models.TextChoices):
        LOW = "low", "Low"
        MODERATE = "moderate", "Moderate"
        HIGH = "high", "High"
        CRITICAL = "critical", "Critical"

    patient = models.ForeignKey("patients.Patient", related_name="allergies", on_delete=models.CASCADE)
    allergen = models.CharField(max_length=150)
    reaction = models.TextField()
    severity = models.CharField(max_length=20, choices=Severity.choices)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Allergy"
        verbose_name_plural = "Allergies"


class Diagnosis(AuditFieldsModel):
    patient = models.ForeignKey("patients.Patient", related_name="diagnoses", on_delete=models.CASCADE)
    visit = models.ForeignKey("patients.Visit", related_name="diagnoses", null=True, blank=True, on_delete=models.SET_NULL)
    diagnosis_code = models.ForeignKey(DiagnosisCode, related_name="diagnoses", null=True, blank=True, on_delete=models.SET_NULL)
    title = models.CharField(max_length=255)
    notes = models.TextField(blank=True)
    is_primary = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Diagnosis"
        verbose_name_plural = "Diagnoses"


class ClinicalNote(AuditFieldsModel):
    patient = models.ForeignKey("patients.Patient", related_name="clinical_notes", on_delete=models.CASCADE)
    visit = models.ForeignKey("patients.Visit", related_name="clinical_notes", null=True, blank=True, on_delete=models.SET_NULL)
    authored_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="clinical_notes", on_delete=models.CASCADE)
    title = models.CharField(max_length=255)
    content = models.TextField()
    revision = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["-created_at"]


class ClinicalNoteVersion(AuditFieldsModel):
    note = models.ForeignKey(ClinicalNote, related_name="versions", on_delete=models.CASCADE)
    revision = models.PositiveIntegerField()
    content = models.TextField()
    changed_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="note_versions", null=True, blank=True, on_delete=models.SET_NULL)

    class Meta:
        ordering = ["-revision"]
        unique_together = ("note", "revision")


class Prescription(AuditFieldsModel):
    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        DISPENSED = "dispensed", "Dispensed"
        CANCELLED = "cancelled", "Cancelled"

    patient = models.ForeignKey("patients.Patient", related_name="prescriptions", on_delete=models.CASCADE)
    visit = models.ForeignKey("patients.Visit", related_name="prescriptions", null=True, blank=True, on_delete=models.SET_NULL)
    prescribed_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="prescriptions", on_delete=models.CASCADE)
    drug = models.ForeignKey("pharmacy.Drug", related_name="prescriptions", null=True, blank=True, on_delete=models.SET_NULL)
    medication_name = models.CharField(max_length=150)
    dosage = models.CharField(max_length=100)
    frequency = models.CharField(max_length=100)
    duration_days = models.PositiveIntegerField()
    route = models.CharField(max_length=100, blank=True)
    instructions = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        ordering = ["-created_at"]


class EHRDocument(AuditFieldsModel):
    patient = models.ForeignKey("patients.Patient", related_name="ehr_documents", on_delete=models.CASCADE)
    visit = models.ForeignKey("patients.Visit", related_name="ehr_documents", null=True, blank=True, on_delete=models.SET_NULL)
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="ehr_documents", on_delete=models.CASCADE)
    document_type = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    file = models.FileField(upload_to="ehr-documents/")

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "EHR document"
        verbose_name_plural = "EHR documents"


class EHRAuditLog(models.Model):
    patient = models.ForeignKey("patients.Patient", related_name="ehr_audit_logs", on_delete=models.CASCADE)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="ehr_audit_logs", null=True, blank=True, on_delete=models.SET_NULL)
    entity_type = models.CharField(max_length=80)
    entity_id = models.PositiveBigIntegerField()
    action = models.CharField(max_length=20)
    payload = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["patient", "created_at"])]
        verbose_name = "EHR audit log"
        verbose_name_plural = "EHR audit logs"
