from django.db.models import F
from rest_framework import decorators, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import HasAnyRole
from apps.pharmacy.models import Drug, PrescriptionDispense
from apps.pharmacy.serializers import DrugSerializer, PrescriptionDispenseSerializer


class AuditSaveMixin:
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


class DrugViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = Drug.objects.select_related("supplier").all()
    serializer_class = DrugSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "pharmacist"]
    search_fields = ["name", "generic_name", "batch_number", "category"]
    filterset_fields = ["category", "supplier"]

    @decorators.action(detail=False, methods=["get"])
    def alerts(self, request):
        queryset = self.get_queryset().filter(stock_quantity__lte=F("reorder_level"))
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class PrescriptionDispenseViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = PrescriptionDispense.objects.select_related("prescription", "drug", "dispensed_by").all()
    serializer_class = PrescriptionDispenseSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "pharmacist"]
    filterset_fields = ["status", "dispensed_by", "drug"]
