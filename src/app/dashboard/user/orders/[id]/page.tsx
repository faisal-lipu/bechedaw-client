"use client";

import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { OrderDetailsView } from "@/components/dashboard/OrderDetailsView";

export default function UserOrderDetailsPage() {
  const params = useParams<{ id: string }>();

  return (
    <DashboardShell allowedRoles={["user"]} title="Order Details">
      <OrderDetailsView orderId={params?.id || ""} backHref="/dashboard/user/orders" />
    </DashboardShell>
  );
}
