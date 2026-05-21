import { Pie, PieChart, ResponsiveContainer, Tooltip, Cell } from "recharts";

import { DataTable } from "@/components/DataTable";
import { PageHeader } from "@/components/PageHeader";
import { useDiseaseTrendReport, usePatientStatsReport, useRevenueReport } from "@/features/reports/api";

const colors = ["#0f766e", "#c46a3f", "#0ea5e9", "#475569"];

export function ReportsPage() {
  const { data: diseaseData = [] } = useDiseaseTrendReport();
  const { data: patientStats = [] } = usePatientStatsReport();
  const { data: revenue = [] } = useRevenueReport();

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Trends" subtitle="Surface decision-grade statistics for clinical burden, revenue, and service demand with exportable outputs." />
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="panel p-6">
          <h2 className="font-display text-2xl text-ink">Disease Trends</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={diseaseData.map((row) => ({ name: row.title, value: row.total }))} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110}>
                  {diseaseData.map((entry, index) => (
                    <Cell key={entry.title} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <DataTable
          columns={[
            { header: "City", render: (row) => row.city || "-" },
            { header: "Gender", render: (row) => row.gender || "-" },
            { header: "Patients", render: (row) => row.total },
          ]}
          rows={patientStats}
        />
      </div>

      <DataTable
        columns={[
          { header: "Payment Method", render: (row) => row.method },
          { header: "Total", render: (row) => row.total },
        ]}
        rows={revenue}
      />
    </div>
  );
}
