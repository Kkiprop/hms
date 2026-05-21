from rest_framework import serializers

from apps.accounts.serializers import UserSerializer
from apps.staff.models import Department, Shift, StaffProfile


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = "__all__"


class StaffProfileSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source="user", read_only=True)

    class Meta:
        model = StaffProfile
        fields = "__all__"


class ShiftSerializer(serializers.ModelSerializer):
    staff_detail = StaffProfileSerializer(source="staff", read_only=True)

    class Meta:
        model = Shift
        fields = "__all__"
