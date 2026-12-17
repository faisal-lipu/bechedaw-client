"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileSettingsView } from "@/components/dashboard/ProfileSettingsView";

export default function SellerProfilePage() {
  return (
    <DashboardShell allowedRoles={["seller"]} title="Store & Profile Settings">
      <ProfileSettingsView />
    </DashboardShell>
  );
}
