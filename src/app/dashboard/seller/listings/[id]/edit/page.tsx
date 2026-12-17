"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ListingForm } from "@/components/dashboard/ListingForm";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Listing } from "@/types/marketplace";

export default function EditListingPage() {
  const params = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    apiFetch<Listing>(`/listings/${params.id}`, { authRequired: true })
      .then((res) => setListing(res))
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [params?.id]);

  return (
    <DashboardShell allowedRoles={["seller"]} requireApprovedSeller title="Edit Listing">
      {loading ? (
        <Skeleton className="mx-auto h-96 max-w-3xl rounded-2xl" />
      ) : listing ? (
        <ListingForm mode="edit" initialListing={listing} />
      ) : (
        <p className="text-center text-sm text-muted-foreground">Listing not found.</p>
      )}
    </DashboardShell>
  );
}
