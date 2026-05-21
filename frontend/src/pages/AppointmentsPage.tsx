import { DataTable } from "@/components/DataTable";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { AppointmentCalendar } from "@/features/appointments/AppointmentCalendar";
import { useAppointments, useDoctorAvailabilities } from "@/features/appointments/api";

export function AppointmentsPage() {
  const { data: appointments = [] } = useAppointments();
  const { data: availability = [] } = useDoctorAvailabilities();

  return (
    <div className="space-y-6">
      <PageHeader title="Appointments & Queue" subtitle="Balance planned consultations with live queue pressure and keep doctor schedules visible to the front desk and wards." />
      <AppointmentCalendar appointments={appointments} />
      <DataTable
        columns={[
          { header: "Patient", render: (row) => row.patient_name },
          { header: "Doctor", render: (row) => row.doctor_name },
          { header: "Date", render: (row) => row.scheduled_date },
          { header: "Queue", render: (row) => `#${row.queue_number}` },
          { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
        ]}
        rows={appointments}
      />
      <DataTable
        columns={[
          { header: "Doctor", render: (row) => row.doctor_name || `#${row.doctor}` },
          { header: "Weekday", render: (row) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][row.weekday] ?? row.weekday },
          { header: "Hours", render: (row) => `${row.start_time} - ${row.end_time}` },
          { header: "Location", render: (row) => row.location },
          { header: "Active", render: (row) => <StatusBadge value={row.is_active ? "active" : "inactive"} /> },
        ]}
        rows={availability}
      />
    </div>
  );
}
