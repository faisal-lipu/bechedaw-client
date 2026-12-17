"use client";

import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { OrderDetailsView } from "@/components/dashboard/OrderDetailsView";

export default function SellerPurchaseDetailsPage() {
  const params = useParams<{ id: string }>();

  return (
    <DashboardShell allowedRoles={["seller"]} title="Purchase Details">
      <OrderDetailsView orderId={params?.id || ""} backHref="/dashboard/seller/purchases" />
    </DashboardShell>
  );
}
