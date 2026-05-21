from rest_framework import serializers

from apps.appointments.models import Appointment, DoctorAvailability


class DoctorAvailabilitySerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source="doctor.get_full_name", read_only=True)

    class Meta:
        model = DoctorAvailability
        fields = "__all__"


class AppointmentSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source="doctor.get_full_name", read_only=True)
    patient_name = serializers.SerializerMethodField()

    class Meta:
        model = Appointment
        fields = "__all__"

    def get_patient_name(self, obj):
        return f"{obj.patient.first_name} {obj.patient.last_name}"
