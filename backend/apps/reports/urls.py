from django.urls import path

from apps.reports.views import DashboardReportView, DiseaseTrendReportView, PatientStatsReportView, RevenueCsvExportView, RevenueReportView

urlpatterns = [
    path("dashboard/", DashboardReportView.as_view(), name="report-dashboard"),
    path("revenue/", RevenueReportView.as_view(), name="report-revenue"),
    path("patients/", PatientStatsReportView.as_view(), name="report-patients"),
    path("diseases/", DiseaseTrendReportView.as_view(), name="report-diseases"),
    path("revenue/export.csv", RevenueCsvExportView.as_view(), name="report-revenue-export"),
]
