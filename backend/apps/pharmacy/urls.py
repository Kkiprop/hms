from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.pharmacy.views import DrugViewSet, PrescriptionDispenseViewSet

router = DefaultRouter()
router.register("drugs", DrugViewSet, basename="drug")
router.register("dispenses", PrescriptionDispenseViewSet, basename="dispense")

urlpatterns = [path("", include(router.urls))]
