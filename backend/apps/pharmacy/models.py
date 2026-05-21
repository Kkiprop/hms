from datetime import timedelta

from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.common.models import AuditFieldsModel


class Drug(AuditFieldsModel):
    name = models.CharField(max_length=150)
    generic_name = models.CharField(max_length=150, blank=True)
    category = models.CharField(max_length=120)
    stock_quantity = models.PositiveIntegerField(default=0)
    reorder_level = models.PositiveIntegerField(default=0)
    batch_number = models.CharField(max_length=80)
    expiry_date = models.DateField()
    supplier = models.ForeignKey("inventory.Supplier", related_name="drugs", null=True, blank=True, on_delete=models.SET_NULL)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        ordering = ["name"]
        indexes = [models.Index(fields=["name", "category", "expiry_date"])]

    @property
    def is_low_stock(self):
        return self.stock_quantity <= self.reorder_level

    @property
    def is_expiring_soon(self):
        return self.expiry_date <= timezone.now().date() + timedelta(days=90)

    def __str__(self):
        return self.name


class PrescriptionDispense(AuditFieldsModel):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PARTIAL = "partial", "Partial"
        DISPENSED = "dispensed", "Dispensed"

    prescription = models.ForeignKey("ehr.Prescription", related_name="dispenses", on_delete=models.CASCADE)
    drug = models.ForeignKey(Drug, related_name="dispenses", on_delete=models.CASCADE)
    dispensed_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="dispensed_prescriptions", on_delete=models.CASCADE)
    quantity_dispensed = models.PositiveIntegerField()
    instructions = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        super().save(*args, **kwargs)
        if is_new:
            self.drug.stock_quantity = max(0, self.drug.stock_quantity - self.quantity_dispensed)
            self.drug.save(update_fields=["stock_quantity", "updated_at"])

    def __str__(self):
        return f"Dispense {self.prescription_id} - {self.drug.name}"
