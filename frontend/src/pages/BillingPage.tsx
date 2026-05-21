import { PageHeader } from "@/components/PageHeader";
import { BillingOverview } from "@/features/billing/BillingOverview";

export function BillingPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Billing & Insurance" subtitle="Generate invoices from services, record payments, and move insurance claims through a traceable workflow." />
      <BillingOverview />
    </div>
  );
}
