from rest_framework import serializers

from apps.pharmacy.models import Drug, PrescriptionDispense


class DrugSerializer(serializers.ModelSerializer):
    is_low_stock = serializers.BooleanField(read_only=True)
    is_expiring_soon = serializers.BooleanField(read_only=True)

    class Meta:
        model = Drug
        fields = "__all__"


class PrescriptionDispenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrescriptionDispense
        fields = "__all__"
