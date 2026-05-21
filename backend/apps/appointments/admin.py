from django.contrib import admin

from apps.appointments.models import Appointment, DoctorAvailability

admin.site.register(DoctorAvailability)
admin.site.register(Appointment)
