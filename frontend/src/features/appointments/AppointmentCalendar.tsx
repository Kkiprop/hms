import dayjs from "dayjs";

import type { Appointment } from "@/types";
import { StatusBadge } from "@/components/StatusBadge";

export function AppointmentCalendar({ appointments }: { appointments: Appointment[] }) {
  const grouped = appointments.reduce<Record<string, Appointment[]>>((acc, appointment) => {
    const key = appointment.scheduled_date;
    acc[key] = acc[key] ?? [];
    acc[key].push(appointment);
    return acc;
  }, {});

  return (
    <div className="panel p-6">
      <h3 className="font-display text-2xl text-ink">Doctor Schedule</h3>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {Object.entries(grouped).map(([date, items]) => (
          <div key={date} className="rounded-3xl border border-slate-100 bg-slate-50/80 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="font-semibold text-ink">{dayjs(date).format("dddd, D MMM YYYY")}</h4>
              <span className="text-sm text-slate-500">{items.length} slots</span>
            </div>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-2xl bg-white p-4">
                  <div>
                    <p className="font-medium text-ink">{item.patient_name}</p>
                    <p className="text-sm text-slate-500">{item.scheduled_time} with {item.doctor_name}</p>
                  </div>
                  <StatusBadge value={item.status} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
