from rest_framework import decorators, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import HasAnyRole
from apps.appointments.models import Appointment, DoctorAvailability
from apps.appointments.serializers import AppointmentSerializer, DoctorAvailabilitySerializer


class AuditSaveMixin:
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


class DoctorAvailabilityViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = DoctorAvailability.objects.select_related("doctor").all()
    serializer_class = DoctorAvailabilitySerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor"]
    filterset_fields = ["doctor", "weekday", "is_active"]


class AppointmentViewSet(AuditSaveMixin, viewsets.ModelViewSet):
    queryset = Appointment.objects.select_related("patient", "doctor", "visit").all()
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse", "receptionist"]
    filterset_fields = ["doctor", "patient", "scheduled_date", "status"]
    search_fields = ["patient__patient_id", "patient__first_name", "patient__last_name", "reason"]
    ordering_fields = ["scheduled_date", "scheduled_time", "queue_number"]

    @decorators.action(detail=False, methods=["get"])
    def queue(self, request):
        doctor = request.query_params.get("doctor")
        scheduled_date = request.query_params.get("scheduled_date")
        queryset = self.filter_queryset(self.get_queryset())
        if doctor:
            queryset = queryset.filter(doctor=doctor)
        if scheduled_date:
            queryset = queryset.filter(scheduled_date=scheduled_date)
        serializer = self.get_serializer(queryset.order_by("queue_number"), many=True)
        return Response(serializer.data)
