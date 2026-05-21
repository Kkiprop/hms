import { useState } from "react";

import { useAuth } from "@/features/auth/useAuth";
import { StatCard } from "@/components/StatCard";
import { DataTable } from "@/components/DataTable";
import { StatusBadge } from "@/components/StatusBadge";
import { useCreateTestCatalog, useCreateTestOrder, useCreateTestResult, useTestCatalog, useTestOrders, useTestResults } from "@/features/lab/api";
import type { DepartmentPatient } from "@/types";

export function LabOrdersPanel({ patient }: { patient?: DepartmentPatient }) {
  const { user } = useAuth();
  const { data: catalog = [] } = useTestCatalog();
  const { data: orders = [] } = useTestOrders();
  const { data: results = [] } = useTestResults();
  const createCatalog = useCreateTestCatalog();
  const createOrder = useCreateTestOrder();
  const createResult = useCreateTestResult();

  const [catalogForm, setCatalogForm] = useState({ code: "", name: "", category: "", sample_type: "", price: "0.00", turnaround_hours: 24 });
  const [orderForm, setOrderForm] = useState({ test: "", status: "ordered", clinical_notes: "" });
  const [resultForm, setResultForm] = useState({ order: "", summary: "", result_data: "{}", verified_at: "" });
  const relevantOrders = patient ? orders.filter((row) => row.patient === patient.id) : orders;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Catalog Tests" value={catalog.length} helper="Diagnostic offerings currently configured" />
        <StatCard label="Active Orders" value={orders.filter((row) => row.status !== "completed").length} helper="Orders still awaiting lab completion" />
        <StatCard label="Verified Results" value={results.filter((row) => Boolean(row.verified_at)).length} helper="Results with verification timestamps" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); createCatalog.mutate(catalogForm); }}>
          <h3 className="font-display text-2xl text-ink">Add Lab Test</h3>
          <input className="field" placeholder="Code" value={catalogForm.code} onChange={(event) => setCatalogForm((state) => ({ ...state, code: event.target.value }))} />
          <input className="field" placeholder="Name" value={catalogForm.name} onChange={(event) => setCatalogForm((state) => ({ ...state, name: event.target.value }))} />
          <input className="field" placeholder="Category" value={catalogForm.category} onChange={(event) => setCatalogForm((state) => ({ ...state, category: event.target.value }))} />
          <input className="field" placeholder="Sample type" value={catalogForm.sample_type} onChange={(event) => setCatalogForm((state) => ({ ...state, sample_type: event.target.value }))} />
          <input className="field" placeholder="Price" value={catalogForm.price} onChange={(event) => setCatalogForm((state) => ({ ...state, price: event.target.value }))} />
          <input className="field" placeholder="Turnaround hours" type="number" value={catalogForm.turnaround_hours} onChange={(event) => setCatalogForm((state) => ({ ...state, turnaround_hours: Number(event.target.value) }))} />
          <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">Create test catalog</button>
        </form>

        <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); if (!patient?.id || !user?.id) { return; } createOrder.mutate({ patient: patient.id, visit: patient.active_visit?.id ?? null, ordered_by: user.id, test: Number(orderForm.test), status: orderForm.status, clinical_notes: orderForm.clinical_notes }); }}>
          <h3 className="font-display text-2xl text-ink">Order Lab Test</h3>
          <input aria-label="Selected patient" title="Selected patient" className="field" disabled value={patient?.patient_id ?? "Lookup a patient first"} />
          <select aria-label="Test catalog" title="Test catalog" className="field" value={orderForm.test} onChange={(event) => setOrderForm((state) => ({ ...state, test: event.target.value }))}>
            <option value="">Select test catalog</option>
            {catalog.map((row) => <option key={row.id} value={row.id}>{row.code} - {row.name}</option>)}
          </select>
          <select aria-label="Order status" title="Order status" className="field" value={orderForm.status} onChange={(event) => setOrderForm((state) => ({ ...state, status: event.target.value }))}>
            <option value="ordered">Ordered</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <textarea className="field min-h-28" placeholder="Clinical notes for the lab" value={orderForm.clinical_notes} onChange={(event) => setOrderForm((state) => ({ ...state, clinical_notes: event.target.value }))} />
          <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300" disabled={!patient?.id || !user?.id} type="submit">Create lab order</button>
        </form>

        <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); createResult.mutate({ order: Number(resultForm.order), reviewed_by: user?.id ?? null, summary: resultForm.summary, result_data: JSON.parse(resultForm.result_data || "{}"), verified_at: resultForm.verified_at || null }); }}>
          <h3 className="font-display text-2xl text-ink">Record Result</h3>
          <select aria-label="Lab order" title="Lab order" className="field" value={resultForm.order} onChange={(event) => setResultForm((state) => ({ ...state, order: event.target.value }))}>
            <option value="">Select lab order</option>
            {relevantOrders.map((row) => <option key={row.id} value={row.id}>Order #{row.id} • Test #{row.test}</option>)}
          </select>
          <textarea className="field min-h-24" placeholder="Result summary" value={resultForm.summary} onChange={(event) => setResultForm((state) => ({ ...state, summary: event.target.value }))} />
          <textarea className="field min-h-24" placeholder='Result data JSON, e.g. {"hb": 12.4}' value={resultForm.result_data} onChange={(event) => setResultForm((state) => ({ ...state, result_data: event.target.value }))} />
          <input aria-label="Verification time" title="Verification time" className="field" type="datetime-local" value={resultForm.verified_at} onChange={(event) => setResultForm((state) => ({ ...state, verified_at: event.target.value }))} />
          <button className="rounded-2xl bg-coral px-5 py-3 text-sm font-semibold text-white" type="submit">Save result</button>
        </form>
      </div>

      <DataTable
        columns={[
          { header: "Patient Ref", render: (row) => `#${row.patient}` },
          { header: "Test Ref", render: (row) => `#${row.test}` },
          { header: "Visit", render: (row) => (row.visit ? `#${row.visit}` : "-") },
          { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
          { header: "Notes", render: (row) => row.clinical_notes || "-" },
        ]}
        rows={orders}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <DataTable
          columns={[
            { header: "Code", render: (row) => row.code },
            { header: "Test", render: (row) => row.name },
            { header: "Category", render: (row) => row.category },
            { header: "Sample", render: (row) => row.sample_type },
            { header: "TAT", render: (row) => `${row.turnaround_hours}h` },
          ]}
          rows={catalog}
        />
        <DataTable
          columns={[
            { header: "Order", render: (row) => `#${row.order}` },
            { header: "Verified", render: (row) => row.verified_at?.slice(0, 10) ?? "Pending" },
            { header: "Reviewer", render: (row) => (row.reviewed_by ? `#${row.reviewed_by}` : "-") },
            { header: "Summary", render: (row) => row.summary },
          ]}
          rows={results}
        />
      </div>
    </div>
  );
}
