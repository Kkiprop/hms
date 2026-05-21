import type { FormEvent } from "react";

import type { DepartmentPatient } from "@/types";

interface DepartmentPatientLookupCardProps {
  title: string;
  subtitle: string;
  patientIdInput: string;
  onPatientIdInputChange: (value: string) => void;
  onSubmit: () => void;
  patient?: DepartmentPatient;
  isLoading?: boolean;
}

export function DepartmentPatientLookupCard({
  title,
  subtitle,
  patientIdInput,
  onPatientIdInputChange,
  onSubmit,
  patient,
  isLoading,
}: DepartmentPatientLookupCardProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <div className="panel p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h3 className="font-display text-2xl text-ink">{title}</h3>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">{subtitle}</p>
        </div>
        <form className="flex w-full max-w-xl flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
          <input
            className="field flex-1"
            placeholder="Enter hospital patient ID"
            value={patientIdInput}
            onChange={(event) => onPatientIdInputChange(event.target.value.toUpperCase())}
          />
          <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">
            {isLoading ? "Searching..." : "Lookup patient"}
          </button>
        </form>
      </div>

      {patient ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Patient ID</p>
            <p className="mt-2 font-semibold text-ink">{patient.patient_id}</p>
          </div>
          <div className="rounded-3xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Demographics</p>
            <p className="mt-2 font-semibold capitalize text-ink">{patient.gender}</p>
            <p className="text-sm text-slate-600">DOB: {patient.date_of_birth}</p>
          </div>
          <div className="rounded-3xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Active Visit</p>
            <p className="mt-2 font-semibold text-ink">{patient.active_visit?.visit_type ?? "No open visit"}</p>
            <p className="text-sm text-slate-600 capitalize">{patient.active_visit?.status ?? "inactive"}</p>
          </div>
          <div className="rounded-3xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">History Snapshot</p>
            <p className="mt-2 font-semibold text-ink">{patient.history_counts.visits} visits</p>
            <p className="text-sm text-slate-600">{patient.history_counts.lab_orders} labs • {patient.history_counts.prescriptions} prescriptions</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}