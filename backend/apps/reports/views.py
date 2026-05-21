import csv
from django.db.models import Count, Sum
from django.http import HttpResponse
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import HasAnyRole
from apps.billing.models import Invoice, Payment
from apps.ehr.models import Diagnosis
from apps.patients.models import Patient


class RoleProtectedAPIView(APIView):
    permission_classes = [IsAuthenticated, HasAnyRole]
    allowed_roles = ["admin", "doctor", "receptionist"]


class DashboardReportView(RoleProtectedAPIView):
    def get(self, request):
        return Response(
            {
                "patients": Patient.objects.count(),
                "active_invoices": Invoice.objects.exclude(status=Invoice.Status.PAID).count(),
                "revenue_total": Payment.objects.aggregate(total=Sum("amount"))["total"] or 0,
                "top_diagnoses": list(
                    Diagnosis.objects.values("title").annotate(total=Count("id")).order_by("-total")[:5]
                ),
            }
        )


class RevenueReportView(RoleProtectedAPIView):
    def get(self, request):
        data = Payment.objects.values("method").annotate(total=Sum("amount")).order_by("method")
        return Response(list(data))


class PatientStatsReportView(RoleProtectedAPIView):
    def get(self, request):
        data = Patient.objects.values("gender", "city").annotate(total=Count("id")).order_by("city", "gender")
        return Response(list(data))


class DiseaseTrendReportView(RoleProtectedAPIView):
    def get(self, request):
        data = Diagnosis.objects.values("title").annotate(total=Count("id")).order_by("-total")[:20]
        return Response(list(data))


class RevenueCsvExportView(RoleProtectedAPIView):
    def get(self, request):
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="revenue-report.csv"'
        writer = csv.writer(response)
        writer.writerow(["Method", "Total"])
        for row in Payment.objects.values("method").annotate(total=Sum("amount")).order_by("method"):
            writer.writerow([row["method"], row["total"]])
        return response
