"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { ListingCardSkeleton } from "@/components/marketplace/ListingCardSkeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Listing } from "@/types/marketplace";

export default function UserWishlistPage() {
  const { refreshUser } = useAuth();
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = () => {
    apiFetch<Listing[]>("/users/wishlist", { authRequired: true })
      .then((res) => setItems(res || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleToggleWishlist = async (listingId: string) => {
    try {
      await apiFetch(`/users/wishlist/${listingId}`, { method: "POST", authRequired: true });
      toast.success("Removed from wishlist");
      await refreshUser();
      loadWishlist();
    } catch (err) {
      toast.error((err as Error).message || "Could not update wishlist.");
    }
  };

  return (
    <DashboardShell allowedRoles={["user"]} title="Saved Wishlist">
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="rounded-2xl border-dashed py-14 text-center">
          <CardContent className="space-y-3">
            <Heart className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="font-heading text-lg font-bold">Your wishlist is empty</p>
            <p className="text-sm text-muted-foreground">
              Save favorite listings to track deals and get notified on price drops.
            </p>
            <Link href="/listings" className={cn(buttonVariants(), "rounded-xl")}>
              Explore Listings
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <ListingCard
              key={item._id}
              listing={item}
              index={idx}
              isWishlisted
              onToggleWishlist={handleToggleWishlist}
            />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
