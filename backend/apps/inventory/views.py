from django.db import models
from rest_framework import decorators, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import HasAnyRole
from apps.inventory.models import InventoryItem, StockMovement, Supplier
from apps.inventory.serializers import InventoryItemSerializer, StockMovementSerializer, SupplierSerializer


class AuditSaveMixin:
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


class SupplierViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin"]
    search_fields = ["name", "contact_person"]


class InventoryItemViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = InventoryItem.objects.select_related("supplier").all()
    serializer_class = InventoryItemSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "pharmacist", "receptionist"]
    search_fields = ["sku", "name", "category", "location"]
    filterset_fields = ["item_type", "category", "supplier"]

    @decorators.action(detail=False, methods=["get"])
    def low_stock(self, request):
        queryset = self.get_queryset().filter(stock_on_hand__lte=models.F("reorder_level"))
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class StockMovementViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = StockMovement.objects.select_related("item").all()
    serializer_class = StockMovementSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "pharmacist"]
    filterset_fields = ["movement_type", "item"]
