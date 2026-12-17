"use client";

import { BuyerOrdersView } from "@/components/dashboard/BuyerOrdersView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function UserOrdersPage() {
  return (
    <DashboardShell allowedRoles={["user"]} title="My Orders">
      <BuyerOrdersView orderDetailsBasePath="/dashboard/user/orders" />
    </DashboardShell>
  );
}
