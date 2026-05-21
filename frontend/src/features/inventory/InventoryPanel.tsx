import { StatCard } from "@/components/StatCard";
import { DataTable } from "@/components/DataTable";
import { StatusBadge } from "@/components/StatusBadge";
import { useInventoryItems, useLowStockItems, useStockMovements, useSuppliers } from "@/features/inventory/api";

export function InventoryPanel() {
  const { data: suppliers = [] } = useSuppliers();
  const { data: items = [] } = useInventoryItems();
  const { data: lowStock = [] } = useLowStockItems();
  const { data: movements = [] } = useStockMovements();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Suppliers" value={suppliers.length} helper="Active supplier records" />
        <StatCard label="Inventory Lines" value={items.length} helper="Equipment and consumables tracked" />
        <StatCard label="Low Stock" value={lowStock.length} helper="Items below reorder threshold" />
        <StatCard label="Stock Movements" value={movements.length} helper="Recorded stock in, out, and adjustments" />
      </div>

      <DataTable
        columns={[
          { header: "SKU", render: (row) => row.sku },
          { header: "Item", render: (row) => row.name },
          { header: "Type", render: (row) => row.item_type },
          { header: "Stock", render: (row) => row.stock_on_hand },
          { header: "Status", render: (row) => <StatusBadge value={row.low_stock ? "low_stock" : "available"} /> },
        ]}
        rows={items}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <DataTable
          columns={[
            { header: "Supplier", render: (row) => row.name },
            { header: "Contact", render: (row) => row.contact_person || "-" },
            { header: "Phone", render: (row) => row.phone_number || "-" },
            { header: "Email", render: (row) => row.email || "-" },
          ]}
          rows={suppliers}
        />
        <DataTable
          columns={[
            { header: "Item Ref", render: (row) => `#${row.item}` },
            { header: "Movement", render: (row) => row.movement_type },
            { header: "Quantity", render: (row) => row.quantity },
            { header: "Reference", render: (row) => row.reference || "-" },
          ]}
          rows={movements}
        />
      </div>
    </div>
  );
}
