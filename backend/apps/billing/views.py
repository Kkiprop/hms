from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import HasAnyRole
from apps.billing.models import InsuranceClaim, Invoice, InvoiceItem, Payment, ServiceCatalog
from apps.billing.serializers import (
    InsuranceClaimSerializer,
    InvoiceItemSerializer,
    InvoiceSerializer,
    PaymentSerializer,
    ServiceCatalogSerializer,
)


class AuditSaveMixin:
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


class ServiceCatalogViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = ServiceCatalog.objects.all()
    serializer_class = ServiceCatalogSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "receptionist"]
    search_fields = ["code", "name", "department"]


class InvoiceViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = Invoice.objects.select_related("patient", "visit").prefetch_related("items", "payments").all()
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "receptionist"]
    filterset_fields = ["status", "patient", "visit"]
    search_fields = ["invoice_number", "patient__patient_id", "patient__first_name", "patient__last_name"]


class InvoiceItemViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = InvoiceItem.objects.select_related("invoice", "service").all()
    serializer_class = InvoiceItemSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "receptionist"]
    filterset_fields = ["invoice", "service"]


class PaymentViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = Payment.objects.select_related("invoice").all()
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "receptionist"]
    filterset_fields = ["invoice", "method"]


class InsuranceClaimViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = InsuranceClaim.objects.select_related("invoice").all()
    serializer_class = InsuranceClaimSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "receptionist"]
    filterset_fields = ["status", "invoice"]
    search_fields = ["claim_number", "insurer_name", "policy_number"]
