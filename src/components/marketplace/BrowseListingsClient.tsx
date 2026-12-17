"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FilterX,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { ListingCardSkeleton } from "@/components/marketplace/ListingCardSkeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import type { Category, Listing, PaginatedResponse } from "@/types/marketplace";

interface BrowseListingsClientProps {
  lockedCategoryId?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}

const CONDITIONS = [
  { value: "", label: "All Conditions" },
  { value: "new", label: "Brand New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular (Views)" },
];

export function BrowseListingsClient({
  lockedCategoryId,
  pageTitle = "Browse Marketplace Listings",
  pageSubtitle = "Search verified pre-owned products across Bangladesh.",
}: BrowseListingsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuth();

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [category, setCategory] = useState(
    () => lockedCategoryId || searchParams.get("category") || "",
  );
  const [minPrice, setMinPrice] = useState(() => searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(() => searchParams.get("maxPrice") || "");
  const [condition, setCondition] = useState(() => searchParams.get("condition") || "");
  const [location, setLocation] = useState(() => searchParams.get("location") || "");
  const [sort, setSort] = useState(() => searchParams.get("sort") || "newest");
  const [page, setPage] = useState(() => Math.max(1, Number(searchParams.get("page")) || 1));

  const [categories, setCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedQueryKey, setLoadedQueryKey] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<Category[]>("/categories")
      .then((res) => {
        if (active) setCategories(res || []);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeQueryParams = new URLSearchParams();
  if (search.trim()) activeQueryParams.set("search", search.trim());
  const activeCategory = lockedCategoryId || category;
  if (activeCategory) activeQueryParams.set("category", activeCategory);
  if (minPrice.trim()) activeQueryParams.set("minPrice", minPrice.trim());
  if (maxPrice.trim()) activeQueryParams.set("maxPrice", maxPrice.trim());
  if (condition) activeQueryParams.set("condition", condition);
  if (location.trim()) activeQueryParams.set("location", location.trim());
  if (sort) activeQueryParams.set("sort", sort);
  activeQueryParams.set("page", String(page));
  activeQueryParams.set("limit", "6");
  const currentQueryKey = activeQueryParams.toString();

  const loading = loadedQueryKey !== currentQueryKey;

  useEffect(() => {
    let active = true;
    apiFetch<PaginatedResponse<Listing>>(`/listings?${currentQueryKey}`)
      .then((data) => {
        if (!active) return;
        setListings(data.items || []);
        setTotal(data.pagination?.total || 0);
        setTotalPages(data.pagination?.totalPages || 1);
      })
      .catch((error) => {
        if (!active) return;
        toast.error((error as Error).message || "Failed to load listings.");
        setListings([]);
      })
      .finally(() => {
        if (active) setLoadedQueryKey(currentQueryKey);
      });

    return () => {
      active = false;
    };
  }, [currentQueryKey]);

  const syncUrl = (nextPage = 1) => {
    if (lockedCategoryId) return;
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    if (condition) params.set("condition", condition);
    if (location.trim()) params.set("location", location.trim());
    if (sort && sort !== "newest") params.set("sort", sort);
    if (nextPage > 1) params.set("page", String(nextPage));

    const qs = params.toString();
    router.replace(qs ? `/listings?${qs}` : "/listings", { scroll: false });
  };

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    syncUrl(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    if (!lockedCategoryId) setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setCondition("");
    setLocation("");
    setSort("newest");
    setPage(1);
    if (!lockedCategoryId) {
      router.replace("/listings", { scroll: false });
    }
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    syncUrl(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleWishlist = async (listingId: string) => {
    if (!user) {
      toast.info("Please sign in to save items to your wishlist.");
      return;
    }

    try {
      const res = await apiFetch<{ added: boolean }>(`/users/wishlist/${listingId}`, {
        method: "POST",
        authRequired: true,
      });
      toast.success(res.added ? "Added to wishlist" : "Removed from wishlist");
      await refreshUser();
    } catch (error) {
      toast.error((error as Error).message || "Could not update wishlist.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border/70 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight">{pageTitle}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{pageSubtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            Showing <strong className="text-foreground">{listings.length}</strong> of{" "}
            <strong className="text-foreground">{total}</strong> results
          </span>
          <select
            aria-label="Sort listings"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-card px-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3">
          <Card className="sticky top-24 rounded-2xl border-border/80">
            <CardContent className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-heading text-base font-bold">
                  <SlidersHorizontal className="h-4 w-4 text-primary" />
                  Filters
                </span>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
                >
                  <FilterX className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <form onSubmit={handleApplyFilters} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Keyword Search
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Title or description..."
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                      }}
                      className="h-9 rounded-xl pl-9"
                    />
                  </div>
                </div>

                {!lockedCategoryId && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        setPage(1);
                      }}
                      className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
                    >
                      <option value="">All Categories</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Price Range (BDT)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      min={0}
                      placeholder="Min ৳"
                      value={minPrice}
                      onChange={(e) => {
                        setMinPrice(e.target.value);
                        setPage(1);
                      }}
                      className="h-9 rounded-xl"
                    />
                    <Input
                      type="number"
                      min={0}
                      placeholder="Max ৳"
                      value={maxPrice}
                      onChange={(e) => {
                        setMaxPrice(e.target.value);
                        setPage(1);
                      }}
                      className="h-9 rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Condition
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => {
                      setCondition(e.target.value);
                      setPage(1);
                    }}
                    className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="e.g., Dhaka, Sylhet"
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        setPage(1);
                      }}
                      className="h-9 rounded-xl pl-9"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full rounded-xl font-semibold">
                  Apply Filters
                </Button>
              </form>
            </CardContent>
          </Card>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ListingCardSkeleton key={idx} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <Card className="rounded-2xl border-dashed py-16 text-center">
              <CardContent className="space-y-3">
                <p className="font-heading text-xl font-bold">No matching listings found</p>
                <p className="mx-auto max-w-md text-sm text-muted-foreground">
                  Try widening your price range, clearing the location filter, or searching another
                  keyword.
                </p>
                <Button onClick={handleClearFilters} variant="outline" className="rounded-xl">
                  Clear All Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((item, idx) => (
                  <ListingCard
                    key={item._id}
                    listing={item}
                    index={idx}
                    isWishlisted={Boolean(user?.wishlist?.includes(item._id))}
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => handlePageChange(page - 1)}
                    className="rounded-xl"
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Previous
                  </Button>

                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const pageNum = i + 1;
                      return (
                        <Button
                          key={pageNum}
                          size="sm"
                          variant={pageNum === page ? "default" : "outline"}
                          onClick={() => handlePageChange(pageNum)}
                          className="h-9 w-9 rounded-xl p-0 font-semibold"
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => handlePageChange(page + 1)}
                    className="rounded-xl"
                  >
                    Next
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
