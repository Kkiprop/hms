import { PageHeader } from "@/components/PageHeader";
import { ShiftBoard } from "@/features/staff/ShiftBoard";

export function StaffPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Staff & Duty Scheduling" subtitle="Assign staff to departments, manage shifts, and surface who is on duty at any point in the care day." />
      <ShiftBoard />
    </div>
  );
}
