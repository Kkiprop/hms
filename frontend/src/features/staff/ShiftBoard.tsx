import dayjs from "dayjs";

import { StatCard } from "@/components/StatCard";
import { DataTable } from "@/components/DataTable";
import { StatusBadge } from "@/components/StatusBadge";
import { useDepartments, useShifts, useStaffProfiles } from "@/features/staff/api";

export function ShiftBoard() {
  const { data: departments = [] } = useDepartments();
  const { data: profiles = [] } = useStaffProfiles();
  const { data: shifts = [] } = useShifts();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Departments" value={departments.length} helper="Configured care and support units" />
        <StatCard label="Staff Profiles" value={profiles.length} helper="Personnel linked to active user accounts" />
        <StatCard label="Shifts" value={shifts.length} helper="Scheduled and active rota entries" />
        <StatCard label="On Duty" value={shifts.filter((row) => row.status === "on_duty").length} helper="Shifts currently marked on duty" />
      </div>

      <DataTable
        columns={[
          { header: "Clinician", render: (row) => row.staff_detail?.user_detail ? `${row.staff_detail.user_detail.first_name} ${row.staff_detail.user_detail.last_name}` : row.staff_detail?.employee_id ?? `#${row.staff}` },
          { header: "Ward", render: (row) => row.ward || "-" },
          { header: "Start", render: (row) => dayjs(row.start_time).format("DD MMM HH:mm") },
          { header: "End", render: (row) => dayjs(row.end_time).format("DD MMM HH:mm") },
          { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
        ]}
        rows={shifts}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <DataTable
          columns={[
            { header: "Employee ID", render: (row) => row.employee_id },
            { header: "Staff", render: (row) => row.user_detail ? `${row.user_detail.first_name} ${row.user_detail.last_name}` : `#${row.user}` },
            { header: "Department", render: (row) => (row.department ? `#${row.department}` : "-") },
            { header: "Specialization", render: (row) => row.specialization || "-" },
          ]}
          rows={profiles}
        />
        <DataTable
          columns={[
            { header: "Code", render: (row) => row.code },
            { header: "Department", render: (row) => row.name },
            { header: "Description", render: (row) => row.description || "-" },
          ]}
          rows={departments}
        />
      </div>
    </div>
  );
}
