from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.billing.views import InsuranceClaimViewSet, InvoiceItemViewSet, InvoiceViewSet, PaymentViewSet, ServiceCatalogViewSet

router = DefaultRouter()
router.register("services", ServiceCatalogViewSet, basename="service")
router.register("invoices", InvoiceViewSet, basename="invoice")
router.register("invoice-items", InvoiceItemViewSet, basename="invoice-item")
router.register("payments", PaymentViewSet, basename="payment")
router.register("claims", InsuranceClaimViewSet, basename="claim")

urlpatterns = [path("", include(router.urls))]
