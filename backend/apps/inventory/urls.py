from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.inventory.views import InventoryItemViewSet, StockMovementViewSet, SupplierViewSet

router = DefaultRouter()
router.register("suppliers", SupplierViewSet, basename="supplier")
router.register("items", InventoryItemViewSet, basename="inventory-item")
router.register("movements", StockMovementViewSet, basename="stock-movement")

urlpatterns = [path("", include(router.urls))]
