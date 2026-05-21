from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.common.models import AuditFieldsModel, SoftDeleteModel


class Patient(SoftDeleteModel, AuditFieldsModel):
    class Gender(models.TextChoices):
        MALE = "male", "Male"
        FEMALE = "female", "Female"
        OTHER = "other", "Other"

    patient_id = models.CharField(max_length=20, unique=True, editable=False)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    middle_name = models.CharField(max_length=100, blank=True)
    date_of_birth = models.DateField()
    gender = models.CharField(max_length=10, choices=Gender.choices)
    phone_number = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    address = models.TextField()
    city = models.CharField(max_length=100)
    blood_group = models.CharField(max_length=5, blank=True)
    national_id = models.CharField(max_length=50, blank=True, db_index=True)
    marital_status = models.CharField(max_length=50, blank=True)
    occupation = models.CharField(max_length=100, blank=True)
    next_of_kin_name = models.CharField(max_length=150)
    next_of_kin_relationship = models.CharField(max_length=100)
    next_of_kin_phone = models.CharField(max_length=30)
    next_of_kin_address = models.TextField(blank=True)
    emergency_contact_name = models.CharField(max_length=150, blank=True)
    emergency_contact_phone = models.CharField(max_length=30, blank=True)

    class Meta:
        ordering = ["last_name", "first_name"]
        indexes = [
            models.Index(fields=["patient_id"]),
            models.Index(fields=["last_name", "first_name"]),
            models.Index(fields=["date_of_birth"]),
        ]

    def __str__(self):
        return f"{self.patient_id} - {self.first_name} {self.last_name}"

    def save(self, *args, **kwargs):
        if not self.patient_id:
            year = timezone.now().year
            hospital_code = getattr(settings, "HOSPITAL_CODE", None) or "HOSP"
            prefix = f"{hospital_code}-{year}-"
            count = Patient.objects.filter(patient_id__startswith=prefix).count() + 1
            self.patient_id = f"{prefix}{count:04d}"
        super().save(*args, **kwargs)


class Visit(AuditFieldsModel):
    class VisitType(models.TextChoices):
        OUTPATIENT = "outpatient", "Outpatient"
        INPATIENT = "inpatient", "Inpatient"
        EMERGENCY = "emergency", "Emergency"
        FOLLOW_UP = "follow_up", "Follow Up"

    class Status(models.TextChoices):
        OPEN = "open", "Open"
        CLOSED = "closed", "Closed"
        REFERRED = "referred", "Referred"

    patient = models.ForeignKey(Patient, related_name="visits", on_delete=models.CASCADE)
    attending_doctor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="attended_visits",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    visit_type = models.CharField(max_length=20, choices=VisitType.choices)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)
    chief_complaint = models.TextField()
    triage_notes = models.TextField(blank=True)
    vitals = models.JSONField(default=dict, blank=True)
    admitted_at = models.DateTimeField(null=True, blank=True)
    discharged_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["patient", "status"])]

    def __str__(self):
        return f"Visit {self.id} - {self.patient.patient_id}"
