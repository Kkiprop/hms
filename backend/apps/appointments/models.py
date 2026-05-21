from django.conf import settings
from django.db import models

from apps.common.models import AuditFieldsModel


class DoctorAvailability(AuditFieldsModel):
    doctor = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="availabilities", on_delete=models.CASCADE)
    weekday = models.PositiveSmallIntegerField(help_text="0=Monday, 6=Sunday")
    start_time = models.TimeField()
    end_time = models.TimeField()
    slot_minutes = models.PositiveIntegerField(default=30)
    location = models.CharField(max_length=120)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["doctor", "weekday", "start_time"]
        unique_together = ("doctor", "weekday", "start_time", "end_time")
        verbose_name = "Doctor availability"
        verbose_name_plural = "Doctor availabilities"

    def __str__(self):
        return f"{self.doctor.get_full_name()} weekday {self.weekday}"


class Appointment(AuditFieldsModel):
    class Status(models.TextChoices):
        BOOKED = "booked", "Booked"
        WAITING = "waiting", "Waiting"
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    patient = models.ForeignKey("patients.Patient", related_name="appointments", on_delete=models.CASCADE)
    doctor = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="appointments", on_delete=models.CASCADE)
    visit = models.ForeignKey("patients.Visit", related_name="appointments", null=True, blank=True, on_delete=models.SET_NULL)
    scheduled_date = models.DateField()
    scheduled_time = models.TimeField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.BOOKED)
    reason = models.TextField()
    queue_number = models.PositiveIntegerField(default=0)
    queue_status = models.CharField(max_length=50, blank=True)

    class Meta:
        ordering = ["scheduled_date", "scheduled_time"]
        indexes = [models.Index(fields=["doctor", "scheduled_date", "status"])]
        unique_together = ("doctor", "scheduled_date", "scheduled_time")

    def save(self, *args, **kwargs):
        if not self.queue_number:
            last_queue = Appointment.objects.filter(doctor=self.doctor, scheduled_date=self.scheduled_date).count()
            self.queue_number = last_queue + 1
        if not self.queue_status:
            self.queue_status = self.status
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Appointment {self.id} - {self.patient.patient_id}"
