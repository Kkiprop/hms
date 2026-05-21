import { useState } from "react";
import { Link } from "react-router-dom";

import { DataTable } from "@/components/DataTable";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/features/auth/useAuth";
import { PatientForm } from "@/features/patients/PatientForm";
import { usePatients } from "@/features/patients/api";

export function PatientsPage() {
  const [search, setSearch] = useState("");
  const { data: patients = [] } = usePatients(search);
  const { user } = useAuth();
  const canRegisterPatients = user?.role === "admin" || user?.role === "receptionist";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient Management"
        subtitle="Register new patients, search records, and reduce duplicate charts before they enter the care pathway."
        action={<input className="field w-full md:w-80" placeholder="Search patient or ID" value={search} onChange={(event) => setSearch(event.target.value)} />}
      />
      {canRegisterPatients ? <PatientForm /> : <div className="panel p-6 text-sm text-slate-600">Patient registration is limited to reception and admin users. Department users should use patient ID lookup and EHR journey views.</div>}
      <DataTable
        columns={[
          { header: "Patient ID", render: (row) => <Link className="font-semibold text-teal" to={`/patients/${row.id}`}>{row.patient_id}</Link> },
          { header: "Name", render: (row) => `${row.first_name} ${row.last_name}` },
          { header: "Gender", render: (row) => row.gender },
          { header: "Phone", render: (row) => row.phone_number },
          { header: "City", render: (row) => row.city },
        ]}
        rows={patients}
      />
    </div>
  );
}
