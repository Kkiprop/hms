import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/useAuth";
import { api } from "@/lib/api";

export function ClinicalNoteEditor({ patientDatabaseId }: { patientDatabaseId?: number }) {
  const { user } = useAuth();
  const [title, setTitle] = useState("Ward round note");
  const [content, setContent] = useState("Assessment: stable. Plan: continue monitoring and review labs in 6 hours.");

  const mutation = useMutation({
    mutationFn: async () =>
      api.post("/ehr/notes/", {
        patient: patientDatabaseId,
        authored_by: user?.id,
        title,
        content,
      }),
  });

  return (
    <div className="panel p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl text-ink">Clinical Notes</h3>
        <button className="rounded-2xl bg-ink px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300" disabled={!patientDatabaseId} onClick={() => mutation.mutate()}>
          Save Note
        </button>
      </div>
      <div className="mt-4 grid gap-4">
        <div>
          <label className="label" htmlFor="clinical-note-patient">Selected Patient Record</label>
          <input id="clinical-note-patient" className="field" value={patientDatabaseId ?? ""} disabled placeholder="Lookup a patient by hospital ID first" />
        </div>
        <div>
          <label className="label" htmlFor="clinical-note-title">Note Title</label>
          <input id="clinical-note-title" className="field" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ward round note" />
        </div>
        <div>
          <label className="label" htmlFor="clinical-note-content">Clinical Note</label>
          <textarea id="clinical-note-content" className="field min-h-48" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Document assessment, plan, medications, and observations." />
        </div>
        {!patientDatabaseId ? <p className="text-sm text-slate-500">Load a patient by hospital ID to attach the note to the correct record.</p> : null}
      </div>
    </div>
  );
}
