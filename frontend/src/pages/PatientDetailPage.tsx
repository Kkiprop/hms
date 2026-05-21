import { useParams } from "react-router-dom";

import { PageHeader } from "@/components/PageHeader";
import { EHRTimeline } from "@/features/ehr/EHRTimeline";
import { usePatientDetail, usePatientJourney } from "@/features/patients/api";

function isFullPatientRecord(record: unknown): record is { first_name: string; last_name: string; city: string; phone_number: string; next_of_kin_name: string; patient_id: string; date_of_birth: string; gender: string } {
  return Boolean(record && typeof record === "object" && "first_name" in record && "last_name" in record);
}

export function PatientDetailPage() {
  const { patientId } = useParams();
  const { data } = usePatientDetail(patientId);
  const journeyPatientId = data?.patient_id;
  const { data: journey } = usePatientJourney(journeyPatientId);

  const timeline = (journey?.journey ?? []).map((event) => ({
    source: event.source,
    label: event.title,
    date: event.occurred_at?.slice(0, 10) ?? "",
    detail: event.summary || event.event_type,
    actor: event.actor,
  }));
  const hasFullRecord = isFullPatientRecord(data);

  return (
    <div className="space-y-6">
      <PageHeader
        title={data ? (hasFullRecord ? `${data.first_name} ${data.last_name}` : `Patient ${data.patient_id}`) : "Patient Profile"}
        subtitle={
          data
            ? hasFullRecord
              ? `${data.patient_id} • ${data.city} • ${data.phone_number}`
              : `${data.patient_id} • Restricted department view`
            : "Loading patient record"
        }
      />
      <div className="panel grid gap-4 p-6 md:grid-cols-3">
        <div>
          <p className="text-sm text-slate-500">Date of birth</p>
          <p className="mt-1 font-medium text-ink">{data?.date_of_birth}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Gender</p>
          <p className="mt-1 font-medium text-ink capitalize">{data?.gender}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Profile access</p>
          <p className="mt-1 font-medium text-ink">{hasFullRecord ? data.next_of_kin_name : "Department-safe view"}</p>
        </div>
      </div>
      <EHRTimeline items={timeline} />
    </div>
  );
}
