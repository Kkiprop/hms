from django.contrib import admin

from apps.pharmacy.models import Drug, PrescriptionDispense

admin.site.register(Drug)
admin.site.register(PrescriptionDispense)
