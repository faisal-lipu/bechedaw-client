"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/types/marketplace";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<Category[]>("/categories")
      .then((res) => setCategories(res || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          Marketplace Departments
        </p>
        <h1 className="font-heading mt-1 text-3xl font-extrabold tracking-tight">
          Browse by Category
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Explore pre-owned electronics, furniture, vehicles, books, fashion, and home appliances.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <Card className="rounded-2xl border-dashed py-14 text-center">
          <CardContent>
            <p className="font-heading text-lg font-bold">No categories available yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link key={cat._id} href={`/categories/${cat._id}`} className="group block h-full">
              <Card className="flex h-full flex-col overflow-hidden rounded-2xl border-border/80 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute right-3 top-3 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                    {cat.listingCount ?? 0} active listings
                  </span>
                </div>
                <CardContent className="flex flex-1 flex-col justify-between gap-3 p-5">
                  <div>
                    <h2 className="font-heading text-xl font-bold group-hover:text-primary transition-colors">
                      {cat.name}
                    </h2>
                    <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center text-sm font-semibold text-primary">
                    Explore {cat.name}
                    <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
