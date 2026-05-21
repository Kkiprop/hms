from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.laboratory.views import TestCatalogViewSet, TestOrderViewSet, TestResultViewSet

router = DefaultRouter()
router.register("catalog", TestCatalogViewSet, basename="test-catalog")
router.register("orders", TestOrderViewSet, basename="test-order")
router.register("results", TestResultViewSet, basename="test-result")

urlpatterns = [path("", include(router.urls))]
