"use client";

import { BuyerOrdersView } from "@/components/dashboard/BuyerOrdersView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function SellerPurchasesPage() {
  return (
    <DashboardShell allowedRoles={["seller"]} title="My Purchases">
      <BuyerOrdersView orderDetailsBasePath="/dashboard/seller/purchases" />
    </DashboardShell>
  );
}
