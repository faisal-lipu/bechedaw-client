"use client";

import Link from "next/link";
import { Heart, MapPin, ShieldCheck, Sparkles, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { formatBDT, getConditionMeta } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Listing } from "@/types/marketplace";

interface ListingCardProps {
  listing: Listing;
  isWishlisted?: boolean;
  onToggleWishlist?: (listingId: string) => void;
  index?: number;
}

export function ListingCard({
  listing,
  isWishlisted = false,
  onToggleWishlist,
  index = 0,
}: ListingCardProps) {
  const conditionMeta = getConditionMeta(listing.condition);
  const coverImage =
    listing.images?.[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800";

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
      className="h-full"
    >
      <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          <Link href={`/listings/${listing._id}`} className="block h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverImage}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          </Link>

          <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
            <Badge
              variant="outline"
              className={`border backdrop-blur-xs font-medium ${conditionMeta.className}`}
            >
              {conditionMeta.label}
            </Badge>
            {listing.isFeatured && (
              <Badge className="bg-amber-500 text-white hover:bg-amber-500 border-0 shadow-xs">
                <Sparkles className="mr-1 h-3 w-3" />
                Featured
              </Badge>
            )}
          </div>

          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggleWishlist(listing._id);
              }}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition-colors ${
                isWishlisted
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-white/60 bg-white/85 text-slate-600 hover:text-rose-600"
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
            </button>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col gap-2.5 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
              {listing.category?.name || "Marketplace"}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Eye className="h-3.5 w-3.5" />
              {listing.views || 0}
            </span>
          </div>

          <Link href={`/listings/${listing._id}`} className="group/title">
            <h3 className="font-heading line-clamp-1 text-base font-bold text-foreground transition-colors group-hover/title:text-primary">
              {listing.title}
            </h3>
          </Link>

          <p className="line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-muted-foreground">
            {listing.description}
          </p>

          <div className="mt-auto pt-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-heading text-xl font-extrabold text-primary">
                {formatBDT(listing.price)}
              </span>
              {listing.seller?.sellerStatus === "approved" && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified
                </span>
              )}
            </div>

            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span className="truncate">{listing.location}</span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="border-t border-border/60 bg-muted/20 p-3">
          <Link
            href={`/listings/${listing._id}`}
            className={cn(buttonVariants(), "w-full rounded-xl font-semibold")}
          >
            View Details
          </Link>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
