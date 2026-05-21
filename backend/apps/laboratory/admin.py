from django.contrib import admin

from apps.laboratory.models import TestCatalog, TestOrder, TestResult

admin.site.register(TestCatalog)
admin.site.register(TestOrder)
admin.site.register(TestResult)
