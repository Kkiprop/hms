from django.contrib import admin

from apps.staff.models import Department, Shift, StaffProfile

admin.site.register(Department)
admin.site.register(StaffProfile)
admin.site.register(Shift)
