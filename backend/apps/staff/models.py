from django.conf import settings
from django.db import models

from apps.common.models import AuditFieldsModel


class Department(AuditFieldsModel):
    name = models.CharField(max_length=120, unique=True)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class StaffProfile(AuditFieldsModel):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, related_name="staff_profile", on_delete=models.CASCADE)
    department = models.ForeignKey(Department, related_name="staff_members", null=True, blank=True, on_delete=models.SET_NULL)
    employee_id = models.CharField(max_length=30, unique=True)
    specialization = models.CharField(max_length=120, blank=True)
    license_number = models.CharField(max_length=80, blank=True)
    hire_date = models.DateField(null=True, blank=True)
    bio = models.TextField(blank=True)

    class Meta:
        ordering = ["employee_id"]

    def __str__(self):
        return f"{self.employee_id} - {self.user.get_full_name()}"


class Shift(AuditFieldsModel):
    class Status(models.TextChoices):
        SCHEDULED = "scheduled", "Scheduled"
        ON_DUTY = "on_duty", "On Duty"
        COMPLETED = "completed", "Completed"
        MISSED = "missed", "Missed"

    staff = models.ForeignKey(StaffProfile, related_name="shifts", on_delete=models.CASCADE)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    ward = models.CharField(max_length=120, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SCHEDULED)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-start_time"]
        indexes = [models.Index(fields=["staff", "start_time"])]

    def __str__(self):
        return f"{self.staff.employee_id} {self.start_time:%Y-%m-%d %H:%M}"
