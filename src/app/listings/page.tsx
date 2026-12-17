"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BrowseListingsClient } from "@/components/marketplace/BrowseListingsClient";
import { ListingCardSkeleton } from "@/components/marketplace/ListingCardSkeleton";

function ListingsWithSearchKey() {
  const searchParams = useSearchParams();
  return <BrowseListingsClient key={searchParams.toString()} />;
}

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <ListingCardSkeleton key={idx} />
            ))}
          </div>
        </div>
      }
    >
      <ListingsWithSearchKey />
    </Suspense>
  );
}
