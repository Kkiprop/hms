import { useState } from "react";

import { useAuth } from "@/features/auth/useAuth";
import { usePrescriptions } from "@/features/ehr/api";
import { StatCard } from "@/components/StatCard";
import { DataTable } from "@/components/DataTable";
import { StatusBadge } from "@/components/StatusBadge";
import { useCreateDispense, useCreateDrug, useDispenses, useDrugAlerts, useDrugs } from "@/features/pharmacy/api";
import type { DepartmentPatient } from "@/types";

export function PharmacyInventory({ patient }: { patient?: DepartmentPatient }) {
  const { user } = useAuth();
  const { data: drugs = [] } = useDrugs();
  const { data: alerts = [] } = useDrugAlerts();
  const { data: dispenses = [] } = useDispenses();
  const { data: prescriptions = [] } = usePrescriptions(patient?.id);
  const createDrug = useCreateDrug();
  const createDispense = useCreateDispense();

  const [drugForm, setDrugForm] = useState({ name: "", generic_name: "", category: "", stock_quantity: 0, reorder_level: 0, batch_number: "", expiry_date: "", supplier: "", unit_price: "0.00" });
  const [dispenseForm, setDispenseForm] = useState({ prescription: "", drug: "", quantity_dispensed: 1, instructions: "", status: "pending" });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Drug Lines" value={drugs.length} helper="Items in the pharmacy formulary" />
        <StatCard label="Low Stock Alerts" value={alerts.length} helper="Drugs at or below reorder level" />
        <StatCard label="Dispense Events" value={dispenses.length} helper="Recorded dispensing transactions" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); createDrug.mutate({ ...drugForm, supplier: drugForm.supplier ? Number(drugForm.supplier) : null }); }}>
          <h3 className="font-display text-2xl text-ink">Add Drug</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <input className="field" placeholder="Drug name" value={drugForm.name} onChange={(event) => setDrugForm((state) => ({ ...state, name: event.target.value }))} />
            <input className="field" placeholder="Generic name" value={drugForm.generic_name} onChange={(event) => setDrugForm((state) => ({ ...state, generic_name: event.target.value }))} />
            <input className="field" placeholder="Category" value={drugForm.category} onChange={(event) => setDrugForm((state) => ({ ...state, category: event.target.value }))} />
            <input className="field" placeholder="Batch number" value={drugForm.batch_number} onChange={(event) => setDrugForm((state) => ({ ...state, batch_number: event.target.value }))} />
            <input className="field" type="number" placeholder="Stock quantity" value={drugForm.stock_quantity} onChange={(event) => setDrugForm((state) => ({ ...state, stock_quantity: Number(event.target.value) }))} />
            <input className="field" type="number" placeholder="Reorder level" value={drugForm.reorder_level} onChange={(event) => setDrugForm((state) => ({ ...state, reorder_level: Number(event.target.value) }))} />
            <input aria-label="Expiry date" title="Expiry date" className="field" type="date" value={drugForm.expiry_date} onChange={(event) => setDrugForm((state) => ({ ...state, expiry_date: event.target.value }))} />
            <input className="field" placeholder="Unit price" value={drugForm.unit_price} onChange={(event) => setDrugForm((state) => ({ ...state, unit_price: event.target.value }))} />
          </div>
          <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">Create drug</button>
        </form>

        <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); if (!user?.id) { return; } createDispense.mutate({ prescription: Number(dispenseForm.prescription), drug: Number(dispenseForm.drug), dispensed_by: user.id, quantity_dispensed: dispenseForm.quantity_dispensed, instructions: dispenseForm.instructions, status: dispenseForm.status }); }}>
          <h3 className="font-display text-2xl text-ink">Dispense Prescription</h3>
          <input aria-label="Selected patient" title="Selected patient" className="field" disabled value={patient?.patient_id ?? "Lookup a patient first"} />
          <select aria-label="Prescription" title="Prescription" className="field" value={dispenseForm.prescription} onChange={(event) => setDispenseForm((state) => ({ ...state, prescription: event.target.value }))}>
            <option value="">Select prescription</option>
            {prescriptions.map((row) => <option key={row.id} value={row.id}>{row.medication_name} • {row.dosage} • {row.status}</option>)}
          </select>
          <select aria-label="Drug stock" title="Drug stock" className="field" value={dispenseForm.drug} onChange={(event) => setDispenseForm((state) => ({ ...state, drug: event.target.value }))}>
            <option value="">Select drug stock</option>
            {drugs.map((row) => <option key={row.id} value={row.id}>{row.name} • {row.stock_quantity} left</option>)}
          </select>
          <input className="field" type="number" placeholder="Quantity dispensed" value={dispenseForm.quantity_dispensed} onChange={(event) => setDispenseForm((state) => ({ ...state, quantity_dispensed: Number(event.target.value) }))} />
          <select aria-label="Dispense status" title="Dispense status" className="field" value={dispenseForm.status} onChange={(event) => setDispenseForm((state) => ({ ...state, status: event.target.value }))}>
            <option value="pending">Pending</option>
            <option value="partial">Partial</option>
            <option value="dispensed">Dispensed</option>
          </select>
          <textarea className="field min-h-24" placeholder="Dispensing instructions" value={dispenseForm.instructions} onChange={(event) => setDispenseForm((state) => ({ ...state, instructions: event.target.value }))} />
          <button className="rounded-2xl bg-coral px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300" disabled={!patient?.id || !user?.id} type="submit">Record dispense</button>
        </form>
      </div>

      <DataTable
        columns={[
          { header: "Drug", render: (row) => row.name },
          { header: "Category", render: (row) => row.category },
          { header: "Stock", render: (row) => row.stock_quantity },
          { header: "Expiry", render: (row) => row.expiry_date },
          { header: "Alert", render: (row) => <StatusBadge value={row.is_low_stock ? "low_stock" : row.is_expiring_soon ? "expiring_soon" : "normal"} /> },
        ]}
        rows={drugs}
      />

      <DataTable
        columns={[
          { header: "Prescription", render: (row) => `#${row.prescription}` },
          { header: "Drug Ref", render: (row) => `#${row.drug}` },
          { header: "Quantity", render: (row) => row.quantity_dispensed },
          { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
          { header: "Instructions", render: (row) => row.instructions || "-" },
        ]}
        rows={dispenses}
      />
    </div>
  );
}
