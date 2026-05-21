import { useMemo, useState } from "react";

import { DataTable } from "@/components/DataTable";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/features/auth/useAuth";
import { useCreateInventoryItem, useCreateStockMovement, useCreateSupplier, useInventoryItems, useStockMovements, useSuppliers } from "@/features/inventory/api";
import { useCreateTestCatalog, useCreateTestOrder, useCreateTestResult, useTestCatalog, useTestOrders, useTestResults } from "@/features/lab/api";
import { DepartmentPatientLookupCard } from "@/features/patients/DepartmentPatientLookupCard";
import { usePatientLookup, usePatients } from "@/features/patients/api";

type LabTab = "tests" | "inventory" | "patient-tests";

const tabs: Array<{ id: LabTab; label: string; description: string }> = [
  { id: "tests", label: "Lab Tests", description: "List and manage the types of tests offered by the laboratory." },
  { id: "inventory", label: "Lab Inventory", description: "Track reagents, chemicals, consumables, and stock movement for the laboratory." },
  { id: "patient-tests", label: "Patient Tests", description: "Look up a patient, place test orders, and update test results." },
];

export function LaboratoryPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<LabTab>("tests");
  const [patientIdInput, setPatientIdInput] = useState("");
  const [patientId, setPatientId] = useState("");
  const { data: patient, isFetching } = usePatientLookup(patientId);
  const { data: patients = [] } = usePatients();
  const { data: catalog = [] } = useTestCatalog();
  const { data: orders = [] } = useTestOrders();
  const { data: results = [] } = useTestResults();
  const { data: suppliers = [] } = useSuppliers();
  const { data: inventoryItems = [] } = useInventoryItems();
  const { data: stockMovements = [] } = useStockMovements();

  const createCatalog = useCreateTestCatalog();
  const createTestOrder = useCreateTestOrder();
  const createTestResult = useCreateTestResult();
  const createSupplier = useCreateSupplier();
  const createInventoryItem = useCreateInventoryItem();
  const createStockMovement = useCreateStockMovement();

  const [showAddPanel, setShowAddPanel] = useState(false);
  const [catalogForm, setCatalogForm] = useState({ code: "", name: "", category: "", sample_type: "", price: "0.00", turnaround_hours: 24 });
  const [supplierForm, setSupplierForm] = useState({ name: "", contact_person: "", phone_number: "", email: "", address: "" });
  const [inventoryForm, setInventoryForm] = useState({ sku: "", name: "", item_type: "consumable", category: "Reagent", unit: "unit", stock_on_hand: "0", reorder_level: "0", supplier: "", location: "Laboratory", notes: "" });
  const [movementForm, setMovementForm] = useState({ item: "", movement_type: "in", quantity: "0", reference: "", notes: "" });
  const [patientOrderForm, setPatientOrderForm] = useState({ test: "", status: "ordered", clinical_notes: "" });
  const [patientResultForm, setPatientResultForm] = useState({ order: "", summary: "", result_data: "{}", verified_at: "" });

  const labInventoryItems = useMemo(
    () => inventoryItems.filter((item) => item.location?.toLowerCase().includes("lab") || item.category.toLowerCase().includes("reagent") || item.category.toLowerCase().includes("chemical")),
    [inventoryItems],
  );

  const patientIdByRecordId = useMemo(
    () => new Map(patients.map((row) => [row.id, row.patient_id])),
    [patients],
  );

  const testNameById = useMemo(
    () => new Map(catalog.map((row) => [row.id, row.name])),
    [catalog],
  );

  const resultByOrderId = useMemo(
    () => new Map(results.map((row) => [row.order, row])),
    [results],
  );

  const relevantPatientOrders = patient ? orders.filter((order) => order.patient === patient.id) : [];

  const patientTestRows = useMemo(
    () => orders.map((order) => ({
      ...order,
      patient_identifier: patientIdByRecordId.get(order.patient) ?? `#${order.patient}`,
      test_name: testNameById.get(order.test) ?? `Test #${order.test}`,
      result: resultByOrderId.get(order.id),
    })),
    [orders, patientIdByRecordId, resultByOrderId, testNameById],
  );

  const currentTab = tabs.find((tab) => tab.id === activeTab);

  return (
    <div className="space-y-6">
      <PageHeader title="Laboratory" subtitle="Organize test definitions, laboratory stock, and patient-specific test work from one department workspace." />

      <div className="panel p-3">
        <div className="grid gap-3 lg:grid-cols-3">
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
              <p className={`text-xs uppercase tracking-[0.24em] ${activeTab === tab.id ? "text-white/65" : "text-slate-500"}`}>Laboratory</p>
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
        <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" onClick={() => {
          setShowAddPanel((value) => {
            const nextValue = !value;
            if (!nextValue) {
              setPatientId("");
              setPatientIdInput("");
            }
            return nextValue;
          });
        }} type="button">
          {showAddPanel ? "Close Add Panel" : `Add ${activeTab === "tests" ? "Lab Test" : activeTab === "inventory" ? "Lab Inventory" : "Patient Test Record"}`}
        </button>
      </div>

      {activeTab === "tests" ? (
        <div className="space-y-6">
          {showAddPanel ? (
            <form className="panel grid gap-4 p-6 md:grid-cols-2 xl:grid-cols-3" onSubmit={(event) => { event.preventDefault(); createCatalog.mutate(catalogForm); }}>
              <input className="field" placeholder="Test code" value={catalogForm.code} onChange={(event) => setCatalogForm((state) => ({ ...state, code: event.target.value }))} />
              <input className="field" placeholder="Test name" value={catalogForm.name} onChange={(event) => setCatalogForm((state) => ({ ...state, name: event.target.value }))} />
              <input className="field" placeholder="Category" value={catalogForm.category} onChange={(event) => setCatalogForm((state) => ({ ...state, category: event.target.value }))} />
              <input className="field" placeholder="Sample type" value={catalogForm.sample_type} onChange={(event) => setCatalogForm((state) => ({ ...state, sample_type: event.target.value }))} />
              <input className="field" placeholder="Price" value={catalogForm.price} onChange={(event) => setCatalogForm((state) => ({ ...state, price: event.target.value }))} />
              <input className="field" placeholder="Turnaround hours" type="number" value={catalogForm.turnaround_hours} onChange={(event) => setCatalogForm((state) => ({ ...state, turnaround_hours: Number(event.target.value) }))} />
              <div className="md:col-span-2 xl:col-span-3 flex justify-end">
                <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">Save lab test</button>
              </div>
            </form>
          ) : null}

          <DataTable
            columns={[
              { header: "Code", render: (row) => row.code },
              { header: "Test Name", render: (row) => row.name },
              { header: "Category", render: (row) => row.category },
              { header: "Sample Type", render: (row) => row.sample_type },
              { header: "Price", render: (row) => row.price },
              { header: "TAT", render: (row) => `${row.turnaround_hours}h` },
            ]}
            rows={catalog}
          />
        </div>
      ) : null}

      {activeTab === "inventory" ? (
        <div className="space-y-6">
          {showAddPanel ? (
            <div className="grid gap-6 xl:grid-cols-3">
              <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); createSupplier.mutate(supplierForm); }}>
                <h3 className="font-display text-2xl text-ink">Add Supplier</h3>
                <input className="field" placeholder="Supplier name" value={supplierForm.name} onChange={(event) => setSupplierForm((state) => ({ ...state, name: event.target.value }))} />
                <input className="field" placeholder="Contact person" value={supplierForm.contact_person} onChange={(event) => setSupplierForm((state) => ({ ...state, contact_person: event.target.value }))} />
                <input className="field" placeholder="Phone number" value={supplierForm.phone_number} onChange={(event) => setSupplierForm((state) => ({ ...state, phone_number: event.target.value }))} />
                <input className="field" placeholder="Email" value={supplierForm.email} onChange={(event) => setSupplierForm((state) => ({ ...state, email: event.target.value }))} />
                <textarea className="field min-h-24" placeholder="Address" value={supplierForm.address} onChange={(event) => setSupplierForm((state) => ({ ...state, address: event.target.value }))} />
                <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">Save supplier</button>
              </form>

              <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); createInventoryItem.mutate({ ...inventoryForm, supplier: inventoryForm.supplier ? Number(inventoryForm.supplier) : null }); }}>
                <h3 className="font-display text-2xl text-ink">Add Lab Inventory</h3>
                <input className="field" placeholder="SKU" value={inventoryForm.sku} onChange={(event) => setInventoryForm((state) => ({ ...state, sku: event.target.value }))} />
                <input className="field" placeholder="Name" value={inventoryForm.name} onChange={(event) => setInventoryForm((state) => ({ ...state, name: event.target.value }))} />
                <input className="field" placeholder="Category e.g Reagent" value={inventoryForm.category} onChange={(event) => setInventoryForm((state) => ({ ...state, category: event.target.value }))} />
                <input className="field" placeholder="Unit" value={inventoryForm.unit} onChange={(event) => setInventoryForm((state) => ({ ...state, unit: event.target.value }))} />
                <input className="field" placeholder="Stock on hand" value={inventoryForm.stock_on_hand} onChange={(event) => setInventoryForm((state) => ({ ...state, stock_on_hand: event.target.value }))} />
                <input className="field" placeholder="Reorder level" value={inventoryForm.reorder_level} onChange={(event) => setInventoryForm((state) => ({ ...state, reorder_level: event.target.value }))} />
                <select aria-label="Supplier" title="Supplier" className="field" value={inventoryForm.supplier} onChange={(event) => setInventoryForm((state) => ({ ...state, supplier: event.target.value }))}>
                  <option value="">No supplier</option>
                  {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
                </select>
                <input className="field" placeholder="Location" value={inventoryForm.location} onChange={(event) => setInventoryForm((state) => ({ ...state, location: event.target.value }))} />
                <textarea className="field min-h-24" placeholder="Notes" value={inventoryForm.notes} onChange={(event) => setInventoryForm((state) => ({ ...state, notes: event.target.value }))} />
                <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">Save inventory item</button>
              </form>

              <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); createStockMovement.mutate({ ...movementForm, item: Number(movementForm.item) }); }}>
                <h3 className="font-display text-2xl text-ink">Record Stock Movement</h3>
                <select aria-label="Inventory item" title="Inventory item" className="field" value={movementForm.item} onChange={(event) => setMovementForm((state) => ({ ...state, item: event.target.value }))}>
                  <option value="">Select inventory item</option>
                  {labInventoryItems.map((item) => <option key={item.id} value={item.id}>{item.sku} - {item.name}</option>)}
                </select>
                <select aria-label="Movement type" title="Movement type" className="field" value={movementForm.movement_type} onChange={(event) => setMovementForm((state) => ({ ...state, movement_type: event.target.value }))}>
                  <option value="in">Stock In</option>
                  <option value="out">Stock Out</option>
                  <option value="adjustment">Adjustment</option>
                </select>
                <input className="field" placeholder="Quantity" value={movementForm.quantity} onChange={(event) => setMovementForm((state) => ({ ...state, quantity: event.target.value }))} />
                <input className="field" placeholder="Reference" value={movementForm.reference} onChange={(event) => setMovementForm((state) => ({ ...state, reference: event.target.value }))} />
                <textarea className="field min-h-24" placeholder="Notes" value={movementForm.notes} onChange={(event) => setMovementForm((state) => ({ ...state, notes: event.target.value }))} />
                <button className="rounded-2xl bg-coral px-5 py-3 text-sm font-semibold text-white" type="submit">Save stock movement</button>
              </form>
            </div>
          ) : null}

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <DataTable
              columns={[
                { header: "SKU", render: (row) => row.sku },
                { header: "Item", render: (row) => row.name },
                { header: "Category", render: (row) => row.category },
                { header: "Stock", render: (row) => row.stock_on_hand },
                { header: "Status", render: (row) => <StatusBadge value={row.low_stock ? "low_stock" : "available"} /> },
              ]}
              rows={labInventoryItems}
            />
            <DataTable
              columns={[
                { header: "Item Ref", render: (row) => `#${row.item}` },
                { header: "Movement", render: (row) => row.movement_type },
                { header: "Quantity", render: (row) => row.quantity },
                { header: "Reference", render: (row) => row.reference || "-" },
              ]}
              rows={stockMovements.filter((movement) => labInventoryItems.some((item) => item.id === movement.item))}
            />
          </div>
        </div>
      ) : null}

      {activeTab === "patient-tests" ? (
        <div className="space-y-6">
          {showAddPanel ? (
            <div className="space-y-6">
              <DepartmentPatientLookupCard
                title="Patient test lookup"
                subtitle="Search by patient ID only when creating or updating a patient test record."
                patientIdInput={patientIdInput}
                onPatientIdInputChange={setPatientIdInput}
                onSubmit={() => setPatientId(patientIdInput.trim())}
                patient={patient}
                isLoading={isFetching}
              />

              <div className="grid gap-6 xl:grid-cols-2">
              <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); if (!patient?.id || !user?.id) { return; } createTestOrder.mutate({ patient: patient.id, visit: patient.active_visit?.id ?? null, ordered_by: user.id, test: Number(patientOrderForm.test), status: patientOrderForm.status, clinical_notes: patientOrderForm.clinical_notes }); }}>
                <h3 className="font-display text-2xl text-ink">Add Patient Test</h3>
                <input aria-label="Selected patient" title="Selected patient" className="field" disabled value={patient?.patient_id ?? "Lookup a patient first"} />
                <select aria-label="Lab test" title="Lab test" className="field" value={patientOrderForm.test} onChange={(event) => setPatientOrderForm((state) => ({ ...state, test: event.target.value }))}>
                  <option value="">Select test type</option>
                  {catalog.map((row) => <option key={row.id} value={row.id}>{row.code} - {row.name}</option>)}
                </select>
                <select aria-label="Order status" title="Order status" className="field" value={patientOrderForm.status} onChange={(event) => setPatientOrderForm((state) => ({ ...state, status: event.target.value }))}>
                  <option value="ordered">Ordered</option>
                  <option value="processing">Processing</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <textarea className="field min-h-28" placeholder="Clinical notes" value={patientOrderForm.clinical_notes} onChange={(event) => setPatientOrderForm((state) => ({ ...state, clinical_notes: event.target.value }))} />
                <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300" disabled={!patient?.id || !user?.id} type="submit">Save patient test</button>
              </form>

              <form className="panel grid gap-4 p-6" onSubmit={(event) => { event.preventDefault(); createTestResult.mutate({ order: Number(patientResultForm.order), reviewed_by: user?.id ?? null, summary: patientResultForm.summary, result_data: JSON.parse(patientResultForm.result_data || "{}"), verified_at: patientResultForm.verified_at || null }); }}>
                <h3 className="font-display text-2xl text-ink">Update Test Result</h3>
                <select aria-label="Patient order" title="Patient order" className="field" value={patientResultForm.order} onChange={(event) => setPatientResultForm((state) => ({ ...state, order: event.target.value }))}>
                  <option value="">Select patient order</option>
                  {relevantPatientOrders.map((row) => <option key={row.id} value={row.id}>Order #{row.id} • Test #{row.test} • {row.status}</option>)}
                </select>
                <textarea className="field min-h-24" placeholder="Result summary" value={patientResultForm.summary} onChange={(event) => setPatientResultForm((state) => ({ ...state, summary: event.target.value }))} />
                <textarea className="field min-h-24" placeholder='Result values JSON e.g. {"glucose": 89}' value={patientResultForm.result_data} onChange={(event) => setPatientResultForm((state) => ({ ...state, result_data: event.target.value }))} />
                <input aria-label="Verified at" title="Verified at" className="field" type="datetime-local" value={patientResultForm.verified_at} onChange={(event) => setPatientResultForm((state) => ({ ...state, verified_at: event.target.value }))} />
                <button className="rounded-2xl bg-coral px-5 py-3 text-sm font-semibold text-white" type="submit">Save test result</button>
              </form>
              </div>
            </div>
          ) : null}

          <DataTable
            columns={[
              { header: "Patient ID", render: (row) => row.patient_identifier },
              { header: "Order", render: (row) => `#${row.id}` },
              { header: "Test", render: (row) => row.test_name },
              { header: "Visit", render: (row) => (row.visit ? `#${row.visit}` : "-") },
              { header: "Order Status", render: (row) => <StatusBadge value={row.status} /> },
              { header: "Result", render: (row) => row.result ? <StatusBadge value={row.result.verified_at ? "verified" : "recorded"} /> : "Pending" },
            ]}
            rows={patientTestRows}
          />
        </div>
      ) : null}
    </div>
  );
}
