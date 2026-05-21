from django.db import models
from django.utils import timezone

from apps.common.models import AuditFieldsModel


class ServiceCatalog(AuditFieldsModel):
    code = models.CharField(max_length=40, unique=True)
    name = models.CharField(max_length=150)
    department = models.CharField(max_length=120)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.code} - {self.name}"


class Invoice(AuditFieldsModel):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        ISSUED = "issued", "Issued"
        PARTIAL = "partial", "Partially Paid"
        PAID = "paid", "Paid"
        VOID = "void", "Void"

    patient = models.ForeignKey("patients.Patient", related_name="invoices", on_delete=models.CASCADE)
    visit = models.ForeignKey("patients.Visit", related_name="invoices", null=True, blank=True, on_delete=models.SET_NULL)
    invoice_number = models.CharField(max_length=30, unique=True, editable=False)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    discount_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    due_date = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.invoice_number

    def save(self, *args, **kwargs):
        if not self.invoice_number:
            self.invoice_number = f"INV-{timezone.now():%Y%m%d}-{Invoice.objects.count() + 1:05d}"
        super().save(*args, **kwargs)

    def recalculate_totals(self):
        subtotal = sum(item.amount for item in self.items.all())
        self.subtotal = subtotal
        self.total_amount = subtotal - self.discount_amount
        self.save(update_fields=["subtotal", "total_amount", "updated_at"])


class InvoiceItem(AuditFieldsModel):
    invoice = models.ForeignKey(Invoice, related_name="items", on_delete=models.CASCADE)
    service = models.ForeignKey(ServiceCatalog, related_name="invoice_items", null=True, blank=True, on_delete=models.SET_NULL)
    description = models.CharField(max_length=255)
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=1)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    class Meta:
        ordering = ["created_at"]

    def save(self, *args, **kwargs):
        self.amount = self.quantity * self.unit_price
        super().save(*args, **kwargs)
        self.invoice.recalculate_totals()


class Payment(AuditFieldsModel):
    class Method(models.TextChoices):
        CASH = "cash", "Cash"
        CARD = "card", "Card"
        MOBILE_MONEY = "mobile_money", "Mobile Money"
        BANK_TRANSFER = "bank_transfer", "Bank Transfer"

    invoice = models.ForeignKey(Invoice, related_name="payments", on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    method = models.CharField(max_length=20, choices=Method.choices)
    reference = models.CharField(max_length=80, blank=True)
    paid_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["-paid_at"]

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        total_paid = sum(payment.amount for payment in self.invoice.payments.all())
        if total_paid >= self.invoice.total_amount:
            self.invoice.status = Invoice.Status.PAID
        elif total_paid > 0:
            self.invoice.status = Invoice.Status.PARTIAL
        self.invoice.save(update_fields=["status", "updated_at"])


class InsuranceClaim(AuditFieldsModel):
    class Status(models.TextChoices):
        SUBMITTED = "submitted", "Submitted"
        REVIEW = "review", "Under Review"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"
        SETTLED = "settled", "Settled"

    invoice = models.OneToOneField(Invoice, related_name="insurance_claim", on_delete=models.CASCADE)
    insurer_name = models.CharField(max_length=150)
    policy_number = models.CharField(max_length=80)
    claim_number = models.CharField(max_length=80, unique=True)
    approved_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SUBMITTED)
    notes = models.TextField(blank=True)

    def __str__(self):
        return self.claim_number
