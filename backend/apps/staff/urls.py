from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.staff.views import DepartmentViewSet, ShiftViewSet, StaffProfileViewSet

router = DefaultRouter()
router.register("departments", DepartmentViewSet, basename="department")
router.register("profiles", StaffProfileViewSet, basename="staff-profile")
router.register("shifts", ShiftViewSet, basename="shift")

urlpatterns = [path("", include(router.urls))]
