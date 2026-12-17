"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileSettingsView } from "@/components/dashboard/ProfileSettingsView";

export default function UserProfilePage() {
  return (
    <DashboardShell allowedRoles={["user"]} title="Profile Settings">
      <ProfileSettingsView />
    </DashboardShell>
  );
}
