from rest_framework import decorators, status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import HasAnyRole
from apps.patients.models import Patient, Visit
from apps.patients.serializers import DepartmentPatientSerializer, PatientDetailSerializer, PatientSerializer, VisitSerializer


class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.alive().all()
    serializer_class = PatientSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse", "receptionist", "lab_technician", "pharmacist"]
    search_fields = ["patient_id", "national_id"]
    filterset_fields = ["gender", "blood_group", "city"]
    ordering_fields = ["created_at", "last_name", "date_of_birth"]

    action_allowed_roles = {
        "create": ["admin", "receptionist"],
        "update": ["admin", "receptionist"],
        "partial_update": ["admin", "receptionist"],
        "destroy": ["admin"],
        "duplicates": ["admin", "receptionist"],
        "lookup": ["admin", "doctor", "nurse", "receptionist", "lab_technician", "pharmacist"],
    }

    department_roles = {"doctor", "nurse", "lab_technician", "pharmacist"}

    def get_permissions(self):
        self.allowed_roles = self.action_allowed_roles.get(self.action, self.allowed_roles)
        return super().get_permissions()

    def get_serializer_class(self):
        if self.action == "lookup":
            return DepartmentPatientSerializer
        if self.request.user.role in self.department_roles and self.action in {"list", "retrieve"}:
            return DepartmentPatientSerializer
        if self.action == "retrieve":
            return PatientDetailSerializer
        return super().get_serializer_class()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)

    @decorators.action(detail=False, methods=["get"])
    def duplicates(self, request):
        first_name = request.query_params.get("first_name", "")
        last_name = request.query_params.get("last_name", "")
        date_of_birth = request.query_params.get("date_of_birth")
        queryset = Patient.objects.alive().filter(first_name__iexact=first_name, last_name__iexact=last_name)
        if date_of_birth:
            queryset = queryset.filter(date_of_birth=date_of_birth)
        serializer = PatientSerializer(queryset[:10], many=True)
        return Response(serializer.data)

    @decorators.action(detail=False, methods=["get"], url_path="lookup")
    def lookup(self, request):
        patient_id = request.query_params.get("patient_id", "").strip()
        if not patient_id:
            return Response({"detail": "patient_id query parameter is required."}, status=status.HTTP_400_BAD_REQUEST)

        patient = self.get_queryset().prefetch_related(
            "visits",
            "appointments",
            "diagnoses",
            "clinical_notes",
            "prescriptions",
            "lab_orders",
            "ehr_documents",
        ).filter(patient_id__iexact=patient_id).first()

        if not patient:
            return Response({"detail": "Patient not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = DepartmentPatientSerializer(patient)
        return Response(serializer.data)


class VisitViewSet(viewsets.ModelViewSet):
    queryset = Visit.objects.select_related("patient", "attending_doctor").all()
    serializer_class = VisitSerializer
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "nurse", "receptionist"]
    filterset_fields = ["visit_type", "status", "patient"]
    search_fields = ["patient__patient_id", "patient__first_name", "patient__last_name", "chief_complaint"]
    ordering_fields = ["created_at", "admitted_at", "discharged_at"]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)
