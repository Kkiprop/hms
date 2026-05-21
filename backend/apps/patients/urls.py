from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.patients.views import PatientViewSet, VisitViewSet

router = DefaultRouter()
router.register("", PatientViewSet, basename="patient")
router.register("visits", VisitViewSet, basename="visit")

urlpatterns = [path("", include(router.urls))]
