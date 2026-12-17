"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BrowseListingsClient } from "@/components/marketplace/BrowseListingsClient";
import { ListingCardSkeleton } from "@/components/marketplace/ListingCardSkeleton";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/types/marketplace";

export default function CategoryListingsPage() {
  const params = useParams<{ id: string }>();
  const [category, setCategory] = useState<Category | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    apiFetch<Category>(`/categories/${params.id}`)
      .then((res) => setCategory(res))
      .catch(() => setCategory(null));
  }, [params?.id]);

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
      <BrowseListingsClient
        lockedCategoryId={params?.id}
        pageTitle={category ? `${category.name} Listings` : "Category Listings"}
        pageSubtitle={
          category?.description || "Browse verified pre-owned products in this category."
        }
      />
    </Suspense>
  );
}
