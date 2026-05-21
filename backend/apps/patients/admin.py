from django.contrib import admin

from apps.patients.models import Patient, Visit


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ("patient_id", "first_name", "last_name", "gender", "phone_number", "city")
    search_fields = ("patient_id", "first_name", "last_name", "national_id")
    list_filter = ("gender", "city", "blood_group")


@admin.register(Visit)
class VisitAdmin(admin.ModelAdmin):
    list_display = ("id", "patient", "visit_type", "status", "attending_doctor", "created_at")
    list_filter = ("visit_type", "status")
    search_fields = ("patient__patient_id", "patient__first_name", "patient__last_name")
