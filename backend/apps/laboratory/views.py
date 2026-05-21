from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import HasAnyRole
from apps.laboratory.models import TestCatalog, TestOrder, TestResult
from apps.laboratory.serializers import TestCatalogSerializer, TestOrderSerializer, TestResultSerializer


class AuditSaveMixin:
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


class TestCatalogViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = TestCatalog.objects.all()
    serializer_class = TestCatalogSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "lab_technician"]
    search_fields = ["code", "name", "category"]


class TestOrderViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = TestOrder.objects.select_related("patient", "visit", "ordered_by", "test").all()
    serializer_class = TestOrderSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse", "lab_technician"]
    filterset_fields = ["status", "patient", "test"]


class TestResultViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = TestResult.objects.select_related("order", "reviewed_by").all()
    serializer_class = TestResultSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "lab_technician", "doctor"]
    filterset_fields = ["order"]
