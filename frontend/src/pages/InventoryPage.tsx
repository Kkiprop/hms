import { PageHeader } from "@/components/PageHeader";
import { InventoryPanel } from "@/features/inventory/InventoryPanel";

export function InventoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Inventory & Equipment" subtitle="Monitor consumables, equipment, suppliers, and low-stock signals that threaten service continuity." />
      <InventoryPanel />
    </div>
  );
}
