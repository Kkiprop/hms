import { StatCard } from "@/components/StatCard";
import { DataTable } from "@/components/DataTable";
import { StatusBadge } from "@/components/StatusBadge";
import { useClaims, useInvoices, usePayments, useServiceCatalog } from "@/features/billing/api";

export function BillingOverview() {
  const { data: services = [] } = useServiceCatalog();
  const { data: invoices = [] } = useInvoices();
  const { data: payments = [] } = usePayments();
  const { data: claims = [] } = useClaims();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Services" value={services.length} helper="Billable catalog entries" />
        <StatCard label="Invoices" value={invoices.length} helper="Billing records currently visible" />
        <StatCard label="Payments" value={payments.length} helper="Receipts posted against invoices" />
        <StatCard label="Claims" value={claims.length} helper="Insurance claims in workflow" />
      </div>

      <DataTable
        columns={[
          { header: "Invoice", render: (row) => row.invoice_number },
          { header: "Patient Ref", render: (row) => `#${row.patient}` },
          { header: "Total", render: (row) => row.total_amount },
          { header: "Due", render: (row) => row.due_date ?? "-" },
          { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
        ]}
        rows={invoices}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <DataTable
          columns={[
            { header: "Method", render: (row) => row.method },
            { header: "Invoice Ref", render: (row) => `#${row.invoice}` },
            { header: "Amount", render: (row) => row.amount },
            { header: "Paid At", render: (row) => row.paid_at.slice(0, 10) },
          ]}
          rows={payments}
        />
        <DataTable
          columns={[
            { header: "Claim", render: (row) => row.claim_number },
            { header: "Insurer", render: (row) => row.insurer_name },
            { header: "Approved", render: (row) => row.approved_amount },
            { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
          ]}
          rows={claims}
        />
      </div>

      <DataTable
        columns={[
          { header: "Code", render: (row) => row.code },
          { header: "Service", render: (row) => row.name },
          { header: "Department", render: (row) => row.department },
          { header: "Unit Price", render: (row) => row.unit_price },
        ]}
        rows={services}
      />
    </div>
  );
}
