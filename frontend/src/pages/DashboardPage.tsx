import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { StatusBadge } from "@/components/StatusBadge";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { DataTable } from "@/components/DataTable";
import { useAppointments } from "@/features/appointments/api";
import { useLowStockItems } from "@/features/inventory/api";
import { useDrugAlerts } from "@/features/pharmacy/api";
import { useDashboardReport, useRevenueReport } from "@/features/reports/api";

export function DashboardPage() {
  const { data: dashboard } = useDashboardReport();
  const { data: revenueData = [] } = useRevenueReport();
  const { data: appointments = [] } = useAppointments();
  const { data: inventoryAlerts = [] } = useLowStockItems();
  const { data: drugAlerts = [] } = useDrugAlerts();
  const waitingAppointments = appointments.filter((row) => row.status === "waiting");
  const inProgressAppointments = appointments.filter((row) => row.status === "in_progress");
  const alertRows = [
    ...drugAlerts.map((row) => ({ area: "Pharmacy", item: row.name, status: row.is_low_stock ? "low_stock" : "expiring_soon", detail: `${row.stock_quantity} units remaining` })),
    ...inventoryAlerts.map((row) => ({ area: "Inventory", item: row.name, status: "low_stock", detail: `${row.stock_on_hand} ${row.unit} on hand` })),
  ].slice(0, 8);
  const formattedRevenue = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Number(dashboard?.revenue_total ?? 0));

  return (
    <div className="space-y-6">
      <PageHeader title="Clinical Command Center" subtitle="Track patient throughput, financial pressure, and operational risk from one hospital-wide command surface." />
      <div className="panel overflow-hidden p-0">
        <div className="grid gap-0 xl:grid-cols-[1.25fr_0.75fr]">
          <div className="bg-gradient-to-br from-ink via-ink to-teal p-8 text-white">
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">Today’s Summary</p>
            <h2 className="mt-4 max-w-xl font-display text-4xl leading-tight">Hospital operations at a glance, with queue pressure, alerts, and revenue visibility in one view.</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-white/55">Revenue Total</p>
                <p className="mt-2 text-3xl font-semibold">{formattedRevenue}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-white/55">Waiting Queue</p>
                <p className="mt-2 text-3xl font-semibold">{waitingAppointments.length}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-white/55">Live Consults</p>
                <p className="mt-2 text-3xl font-semibold">{inProgressAppointments.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white/70 p-8">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Operational Priorities</p>
            <div className="mt-6 space-y-4">
              <div className="rounded-3xl border border-slate-100 bg-slate-50/80 p-4">
                <p className="text-sm font-semibold text-ink">Top Diagnosis Load</p>
                <p className="mt-1 text-sm text-slate-600">{dashboard?.top_diagnoses?.[0] ? `${dashboard.top_diagnoses[0].title} leads with ${dashboard.top_diagnoses[0].total} cases.` : "No diagnosis trend data yet."}</p>
              </div>
              <div className="rounded-3xl border border-slate-100 bg-slate-50/80 p-4">
                <p className="text-sm font-semibold text-ink">Alert Concentration</p>
                <p className="mt-1 text-sm text-slate-600">{alertRows.length} active stock or expiry alerts require operational follow-up.</p>
              </div>
              <div className="rounded-3xl border border-slate-100 bg-slate-50/80 p-4">
                <p className="text-sm font-semibold text-ink">Billing Exposure</p>
                <p className="mt-1 text-sm text-slate-600">{dashboard?.active_invoices ?? 0} invoices remain outstanding across current encounters.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Patients" value={dashboard?.patients ?? 0} helper="Registered patients across the facility" tone="teal" />
        <StatCard label="Appointments" value={appointments.length} helper={`${waitingAppointments.length} waiting and ${inProgressAppointments.length} in active review`} tone="slate" />
        <StatCard label="Outstanding Invoices" value={dashboard?.active_invoices ?? 0} helper="Open billing records requiring collection or claim processing" tone="coral" />
        <StatCard label="Critical Alerts" value={inventoryAlerts.length + drugAlerts.length} helper={`${drugAlerts.length} pharmacy alerts and ${inventoryAlerts.length} inventory shortages`} tone="amber" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="panel p-6">
          <h2 className="font-display text-2xl text-ink">Revenue Pulse</h2>
          <p className="mt-2 text-sm text-slate-500">Payment performance by collection channel.</p>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe4dd" />
                <XAxis dataKey="method" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#0f766e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <DataTable
            columns={[
              { header: "Diagnosis", render: (row) => row.title },
              { header: "Cases", render: (row) => row.total },
            ]}
            rows={dashboard?.top_diagnoses ?? []}
          />
          <DataTable
            columns={[
              { header: "Area", render: (row) => row.area },
              { header: "Item", render: (row) => row.item },
              { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
              { header: "Detail", render: (row) => row.detail },
            ]}
            rows={alertRows}
          />
        </div>
      </div>
    </div>
  );
}
