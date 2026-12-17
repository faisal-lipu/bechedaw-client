"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ListingForm } from "@/components/dashboard/ListingForm";

export default function CreateListingPage() {
  return (
    <DashboardShell allowedRoles={["seller"]} requireApprovedSeller title="Create Listing">
      <ListingForm mode="create" />
    </DashboardShell>
  );
}
