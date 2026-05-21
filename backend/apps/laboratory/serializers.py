from rest_framework import serializers

from apps.laboratory.models import TestCatalog, TestOrder, TestResult


class TestCatalogSerializer(serializers.ModelSerializer):
    class Meta:
        model = TestCatalog
        fields = "__all__"


class TestOrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = TestOrder
        fields = "__all__"


class TestResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = TestResult
        fields = "__all__"
