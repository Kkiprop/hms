from django.conf import settings
from django.db import models

from apps.common.models import AuditFieldsModel


class TestCatalog(AuditFieldsModel):
    code = models.CharField(max_length=40, unique=True)
    name = models.CharField(max_length=150)
    category = models.CharField(max_length=120)
    sample_type = models.CharField(max_length=120)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    turnaround_hours = models.PositiveIntegerField(default=24)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.code} - {self.name}"


class TestOrder(AuditFieldsModel):
    class Status(models.TextChoices):
        ORDERED = "ordered", "Ordered"
        PROCESSING = "processing", "Processing"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    patient = models.ForeignKey("patients.Patient", related_name="lab_orders", on_delete=models.CASCADE)
    visit = models.ForeignKey("patients.Visit", related_name="lab_orders", null=True, blank=True, on_delete=models.SET_NULL)
    ordered_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="ordered_lab_tests", on_delete=models.CASCADE)
    test = models.ForeignKey(TestCatalog, related_name="orders", on_delete=models.CASCADE)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ORDERED)
    clinical_notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.patient.patient_id} - {self.test.code}"


class TestResult(AuditFieldsModel):
    order = models.OneToOneField(TestOrder, related_name="result", on_delete=models.CASCADE)
    reviewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="reviewed_test_results", null=True, blank=True, on_delete=models.SET_NULL)
    summary = models.TextField()
    result_data = models.JSONField(default=dict, blank=True)
    attachment = models.FileField(upload_to="lab-results/", blank=True)
    verified_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Result for order {self.order_id}"
