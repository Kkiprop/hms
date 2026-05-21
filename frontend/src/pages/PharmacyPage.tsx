import { useMemo, useState } from "react";

import { DataTable } from "@/components/DataTable";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/features/auth/useAuth";
import { usePrescriptions } from "@/features/ehr/api";
import { DepartmentPatientLookupCard } from "@/features/patients/DepartmentPatientLookupCard";
import { usePatientLookup, usePatients } from "@/features/patients/api";
import { useCreateDispense, useCreateDrug, useDispenses, useDrugAlerts, useDrugs } from "@/features/pharmacy/api";

type PharmacyTab = "drug-inventory" | "patient-prescription";

const tabs: Array<{ id: PharmacyTab; label: string; description: string }> = [
  {
    id: "drug-inventory",
    label: "Drug Inventory",
    description: "Manage drug stock lines, expiry exposure, and reorder pressure from one inventory workspace.",
  },
  {
    id: "patient-prescription",
    label: "Patient Prescription",
    description: "Review prescription demand across patients and dispense medication after looking up the hospital patient ID.",
  },
];

export function PharmacyPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<PharmacyTab>("drug-inventory");
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [patientIdInput, setPatientIdInput] = useState("");
  const [patientId, setPatientId] = useState("");
  const { data: patient, isFetching } = usePatientLookup(patientId);
  const { data: patients = [] } = usePatients();
  const { data: drugs = [] } = useDrugs();
  const { data: alerts = [] } = useDrugAlerts();
  const { data: dispenses = [] } = useDispenses();
  const { data: allPrescriptions = [] } = usePrescriptions();
  const { data: patientPrescriptions = [] } = usePrescriptions(patient?.id);

  const createDrug = useCreateDrug();
  const createDispense = useCreateDispense();

  const [drugForm, setDrugForm] = useState({ name: "", generic_name: "", category: "", stock_quantity: 0, reorder_level: 0, batch_number: "", expiry_date: "", supplier: "", unit_price: "0.00" });
  const [dispenseForm, setDispenseForm] = useState({ prescription: "", drug: "", quantity_dispensed: 1, instructions: "", status: "pending" });

  const currentTab = tabs.find((tab) => tab.id === activeTab);

  const patientIdByRecordId = useMemo(
    () => new Map(patients.map((row) => [row.id, row.patient_id])),
    [patients],
  );

  const drugNameById = useMemo(
    () => new Map(drugs.map((row) => [row.id, row.name])),
    [drugs],
  );

  const prescriptionById = useMemo(
    () => new Map(allPrescriptions.map((row) => [row.id, row])),
    [allPrescriptions],
  );

  const prescriptionRows = useMemo(
    () => allPrescriptions.map((row) => ({
      ...row,
      patient_identifier: patientIdByRecordId.get(row.patient) ?? `#${row.patient}`,
    })),
    [allPrescriptions, patientIdByRecordId],
  );

  const dispenseRows = useMemo(
    () => dispenses.map((row) => {
      const prescription = prescriptionById.get(row.prescription);
      return {
        ...row,
        patient_identifier: prescription ? patientIdByRecordId.get(prescription.patient) ?? `#${prescription.patient}` : "-",
        medication_name: prescription?.medication_name ?? `Prescription #${row.prescription}`,
        drug_name: drugNameById.get(row.drug) ?? `Drug #${row.drug}`,
      };
    }),
    [dispenses, drugNameById, patientIdByRecordId, prescriptionById],
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Pharmacy" subtitle="Run medication stock and prescription-dispense work from a cleaner department workflow." />

      <div className="panel p-3">
        <div className="grid gap-3 lg:grid-cols-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`rounded-3xl px-5 py-4 text-left transition ${activeTab === tab.id ? "bg-ink text-white" : "bg-slate-50 text-slate-700 hover:bg-slate-100"}`}
              onClick={() => {
                setActiveTab(tab.id);
                setShowAddPanel(false);
                setPatientId("");
                setPatientIdInput("");
              }}
              type="button"
            >
              <p className={`text-xs uppercase tracking-[0.24em] ${activeTab === tab.id ? "text-white/65" : "text-slate-500"}`}>Pharmacy</p>
              <p className="mt-2 font-display text-2xl">{tab.label}</p>
              <p className={`mt-2 text-sm leading-6 ${activeTab === tab.id ? "text-white/75" : "text-slate-600"}`}>{tab.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white/60 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-teal/70">Current Workspace</p>
          <h2 className="mt-2 font-display text-3xl text-ink">{currentTab?.label}</h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">{currentTab?.description}</p>
        </div>
        <button
          className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white"
          onClick={() => {
            setShowAddPanel((value) => {
              const nextValue = !value;
              if (!nextValue) {
                setPatientId("");
                setPatientIdInput("");
              }
              return nextValue;
            });
          }}
          type="button"
        >
          {showAddPanel ? "Close Add Panel" : `Add ${activeTab === "drug-inventory" ? "Drug" : "Patient Prescription"}`}
        </button>
      </div>

      {activeTab === "drug-inventory" ? (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Drug Lines" value={drugs.length} helper="Items in the pharmacy formulary" />
            <StatCard label="Low Stock Alerts" value={alerts.length} helper="Drugs at or below reorder level" tone="coral" />
            <StatCard label="Dispense Events" value={dispenses.length} helper="Recorded dispensing transactions" tone="slate" />
          </div>

          {showAddPanel ? (
            <form className="panel grid gap-4 p-6 md:grid-cols-2 xl:grid-cols-4" onSubmit={(event) => { event.preventDefault(); createDrug.mutate({ ...drugForm, supplier: drugForm.supplier ? Number(drugForm.supplier) : null }); }}>
              <input className="field" placeholder="Drug name" value={drugForm.name} onChange={(event) => setDrugForm((state) => ({ ...state, name: event.target.value }))} />
              <input className="field" placeholder="Generic name" value={drugForm.generic_name} onChange={(event) => setDrugForm((state) => ({ ...state, generic_name: event.target.value }))} />
              <input className="field" placeholder="Category" value={drugForm.category} onChange={(event) => setDrugForm((state) => ({ ...state, category: event.target.value }))} />
              <input className="field" placeholder="Batch number" value={drugForm.batch_number} onChange={(event) => setDrugForm((state) => ({ ...state, batch_number: event.target.value }))} />
              <input className="field" type="number" placeholder="Stock quantity" value={drugForm.stock_quantity} onChange={(event) => setDrugForm((state) => ({ ...state, stock_quantity: Number(event.target.value) }))} />
              <input className="field" type="number" placeholder="Reorder level" value={drugForm.reorder_level} onChange={(event) => setDrugForm((state) => ({ ...state, reorder_level: Number(event.target.value) }))} />
              <input aria-label="Expiry date" title="Expiry date" className="field" type="date" value={drugForm.expiry_date} onChange={(event) => setDrugForm((state) => ({ ...state, expiry_date: event.target.value }))} />
              <input className="field" placeholder="Unit price" value={drugForm.unit_price} onChange={(event) => setDrugForm((state) => ({ ...state, unit_price: event.target.value }))} />
              <div className="md:col-span-2 xl:col-span-4 flex justify-end">
                <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">Save drug</button>
              </div>
            </form>
          ) : null}

          <DataTable
            columns={[
              { header: "Drug", render: (row) => row.name },
              { header: "Generic", render: (row) => row.generic_name },
              { header: "Category", render: (row) => row.category },
              { header: "Stock", render: (row) => row.stock_quantity },
              { header: "Expiry", render: (row) => row.expiry_date },
              { header: "Alert", render: (row) => <StatusBadge value={row.is_low_stock ? "low_stock" : row.is_expiring_soon ? "expiring_soon" : "normal"} /> },
            ]}
            rows={drugs}
          />
        </div>
      ) : null}

      {activeTab === "patient-prescription" ? (
        <div className="space-y-6">
          {showAddPanel ? (
            <div className="space-y-6">
              <DepartmentPatientLookupCard
                title="Pharmacy patient lookup"
                subtitle="Look up the hospital patient ID only when dispensing medication for a patient prescription."
                patientIdInput={patientIdInput}
                onPatientIdInputChange={setPatientIdInput}
                onSubmit={() => setPatientId(patientIdInput.trim())}
                patient={patient}
                isLoading={isFetching}
              />

              <form className="panel grid gap-4 p-6 xl:grid-cols-2" onSubmit={(event) => { event.preventDefault(); if (!user?.id) { return; } createDispense.mutate({ prescription: Number(dispenseForm.prescription), drug: Number(dispenseForm.drug), dispensed_by: user.id, quantity_dispensed: dispenseForm.quantity_dispensed, instructions: dispenseForm.instructions, status: dispenseForm.status }); }}>
                <div className="grid gap-4">
                  <h3 className="font-display text-2xl text-ink">Dispense Prescription</h3>
                  <input aria-label="Selected patient" title="Selected patient" className="field" disabled value={patient?.patient_id ?? "Lookup a patient first"} />
                  <select aria-label="Prescription" title="Prescription" className="field" value={dispenseForm.prescription} onChange={(event) => setDispenseForm((state) => ({ ...state, prescription: event.target.value }))}>
                    <option value="">Select prescription</option>
                    {patientPrescriptions.map((row) => <option key={row.id} value={row.id}>{row.medication_name} • {row.dosage} • {row.status}</option>)}
                  </select>
                  <select aria-label="Drug stock" title="Drug stock" className="field" value={dispenseForm.drug} onChange={(event) => setDispenseForm((state) => ({ ...state, drug: event.target.value }))}>
                    <option value="">Select drug stock</option>
                    {drugs.map((row) => <option key={row.id} value={row.id}>{row.name} • {row.stock_quantity} left</option>)}
                  </select>
                </div>
                <div className="grid gap-4">
                  <input className="field" type="number" placeholder="Quantity dispensed" value={dispenseForm.quantity_dispensed} onChange={(event) => setDispenseForm((state) => ({ ...state, quantity_dispensed: Number(event.target.value) }))} />
                  <select aria-label="Dispense status" title="Dispense status" className="field" value={dispenseForm.status} onChange={(event) => setDispenseForm((state) => ({ ...state, status: event.target.value }))}>
                    <option value="pending">Pending</option>
                    <option value="partial">Partial</option>
                    <option value="dispensed">Dispensed</option>
                  </select>
                  <textarea className="field min-h-32" placeholder="Dispensing instructions" value={dispenseForm.instructions} onChange={(event) => setDispenseForm((state) => ({ ...state, instructions: event.target.value }))} />
                  <div className="flex justify-end">
                    <button className="rounded-2xl bg-coral px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300" disabled={!patient?.id || !user?.id} type="submit">Record dispense</button>
                  </div>
                </div>
              </form>
            </div>
          ) : null}

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <DataTable
              columns={[
                { header: "Patient ID", render: (row) => row.patient_identifier },
                { header: "Medication", render: (row) => row.medication_name },
                { header: "Dosage", render: (row) => row.dosage },
                { header: "Frequency", render: (row) => row.frequency },
                { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
              ]}
              rows={prescriptionRows}
            />

            <DataTable
              columns={[
                { header: "Patient ID", render: (row) => row.patient_identifier },
                { header: "Medication", render: (row) => row.medication_name },
                { header: "Drug", render: (row) => row.drug_name },
                { header: "Quantity", render: (row) => row.quantity_dispensed },
                { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
              ]}
              rows={dispenseRows}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
