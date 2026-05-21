from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.accounts.permissions import HasAnyRole
from apps.staff.models import Department, Shift, StaffProfile
from apps.staff.serializers import DepartmentSerializer, ShiftSerializer, StaffProfileSerializer


class AuditSaveMixin:
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


class DepartmentViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin"]
    search_fields = ["name", "code"]


class StaffProfileViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = StaffProfile.objects.select_related("user", "department").all()
    serializer_class = StaffProfileSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse", "receptionist", "lab_technician", "pharmacist"]
    search_fields = ["employee_id", "user__first_name", "user__last_name", "specialization"]
    filterset_fields = ["department", "user__role"]


class ShiftViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = Shift.objects.select_related("staff", "staff__user").all()
    serializer_class = ShiftSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse"]
    filterset_fields = ["status", "staff"]
    ordering_fields = ["start_time", "end_time", "created_at"]
