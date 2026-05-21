import { useState } from "react";

import { ClinicalNoteEditor } from "@/features/ehr/ClinicalNoteEditor";
import { EHRTimeline } from "@/features/ehr/EHRTimeline";
import { PageHeader } from "@/components/PageHeader";
import { DepartmentPatientLookupCard } from "@/features/patients/DepartmentPatientLookupCard";
import { usePatientJourney, usePatientLookup } from "@/features/patients/api";

export function EhrPage() {
  const [patientIdInput, setPatientIdInput] = useState("");
  const [patientId, setPatientId] = useState("");
  const { data: patient, isFetching } = usePatientLookup(patientId);
  const { data: journey } = usePatientJourney(patientId);
  const hasPatient = Boolean(patient);

  const timeline = (journey?.journey ?? []).map((event) => ({
    source: event.source,
    label: event.title,
    date: event.occurred_at.slice(0, 10),
    detail: event.summary || event.event_type,
    actor: event.actor,
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="Electronic Health Records" subtitle="Longitudinal view of diagnoses, allergies, prescriptions, notes, and supporting documents for clinical continuity." />
      <DepartmentPatientLookupCard
        title="Load patient EHR by hospital ID"
        subtitle="Clinical departments should work from the registration-issued patient ID. This view loads the restricted patient summary and the full hospital journey without exposing contact details."
        patientIdInput={patientIdInput}
        onPatientIdInputChange={setPatientIdInput}
        onSubmit={() => setPatientId(patientIdInput.trim())}
        patient={patient}
        isLoading={isFetching}
      />
      {hasPatient ? (
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <EHRTimeline items={timeline} />
          <ClinicalNoteEditor patientDatabaseId={patient?.id} />
        </div>
      ) : null}
    </div>
  );
}
