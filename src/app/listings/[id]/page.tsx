"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Eye,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate, getConditionMeta } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Listing, ReviewItem } from "@/types/marketplace";

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const id = params?.id;
    if (!id) return;
    let active = true;

    Promise.all([
      apiFetch<Listing>(`/listings/${id}`, { optionalAuth: true }),
      apiFetch<ReviewItem[]>(`/reviews/listing/${id}`).catch(() => []),
    ])
      .then(([listingData, reviewData]) => {
        if (active) {
          setListing(listingData);
          setReviews(reviewData);
        }
      })
      .catch((error) => {
        if (active) setErrorMsg((error as Error).message || "Listing not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params?.id]);

  const handleToggleWishlist = async () => {
    if (!user) {
      toast.info("Please sign in to save listings to your wishlist.");
      router.push(`/login?redirect=/listings/${params?.id}`);
      return;
    }

    try {
      const res = await apiFetch<{ added: boolean }>(`/users/wishlist/${params?.id}`, {
        method: "POST",
        authRequired: true,
      });
      toast.success(res.added ? "Added to wishlist" : "Removed from wishlist");
      await refreshUser();
    } catch (error) {
      toast.error((error as Error).message || "Failed to update wishlist.");
    }
  };

  const handleBuyNow = () => {
    if (!listing) return;
    if (!user) {
      toast.info("Please sign in to proceed with checkout.");
      router.push(`/login?redirect=/checkout/${listing._id}`);
      return;
    }
    router.push(`/checkout/${listing._id}`);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="aspect-[4/3] rounded-2xl lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (errorMsg || !listing) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-bold">Listing Unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">{errorMsg}</p>
        <Link href="/listings" className={cn(buttonVariants(), "mt-6 rounded-xl")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Listings
        </Link>
      </div>
    );
  }

  const conditionMeta = getConditionMeta(listing.condition);
  const images =
    listing.images?.length > 0
      ? listing.images
      : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900"];
  const isWishlisted = Boolean(user?.wishlist?.includes(listing._id));
  const isOwnListing = user?.id === listing.sellerId;
  const isSold = listing.status === "sold";
  const isApprovedPublic = listing.status === "approved" || listing.status === "active";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse Listings
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-4 lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-muted shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[selectedImage] || images[0]}
              alt={listing.title}
              className="h-full w-full object-cover"
            />
            {isSold && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55">
                <span className="rounded-xl bg-white px-6 py-2 font-heading text-xl font-extrabold uppercase tracking-wider text-slate-900">
                  Sold Out
                </span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square overflow-hidden rounded-xl border-2 transition-all ${
                    selectedImage === idx
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border opacity-75 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={`${listing.title} view ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Description */}
          <Card className="rounded-2xl border-border/80">
            <CardHeader>
              <CardTitle className="font-heading text-lg font-bold">Product Description</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {listing.description}
              </p>
              <div className="grid gap-3 border-t border-border/70 pt-4 text-xs text-muted-foreground sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-amber-600" />
                  <span>Location: {listing.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>Listed: {formatDate(listing.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-primary" />
                  <span>{listing.views || 0} views</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Purchase & Seller Sidebar */}
        <div className="space-y-6 lg:col-span-5">
          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardContent className="space-y-5 p-6">
              <div className="flex flex-wrap items-center gap-2">
                {listing.category?.name && (
                  <Link
                    href={`/categories/${listing.category._id || listing.categoryId}`}
                    className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground hover:bg-secondary/80"
                  >
                    {listing.category.name}
                  </Link>
                )}
                <Badge variant="outline" className={`border ${conditionMeta.className}`}>
                  {conditionMeta.label}
                </Badge>
                {listing.isFeatured && (
                  <Badge className="bg-amber-500 text-white border-0">
                    <Sparkles className="mr-1 h-3 w-3" />
                    Featured
                  </Badge>
                )}
              </div>

              <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                {listing.title}
              </h1>

              <div className="flex items-baseline justify-between border-y border-border/70 py-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Asking Price
                  </p>
                  <p className="font-heading text-3xl font-extrabold text-primary">
                    {formatBDT(listing.price)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Payment Protection
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  size="lg"
                  disabled={!isApprovedPublic || isSold || isOwnListing}
                  onClick={handleBuyNow}
                  className="h-12 w-full rounded-xl text-base font-bold"
                >
                  <ShoppingBag className="mr-2 h-4.5 w-4.5" />
                  {isSold
                    ? "Already Sold"
                    : isOwnListing
                      ? "This Is Your Listing"
                      : !isApprovedPublic
                        ? `Listing Status: ${listing.status}`
                        : "Buy Now"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleToggleWishlist}
                  className="h-11 w-full rounded-xl font-semibold"
                >
                  <Heart
                    className={`mr-2 h-4 w-4 ${
                      isWishlisted ? "fill-rose-500 text-rose-500" : ""
                    }`}
                  />
                  {isWishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Seller Info Card */}
          <Card className="rounded-2xl border-border/80">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base font-bold">Seller Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3.5">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={listing.seller?.profileImage} alt={listing.seller?.name} />
                  <AvatarFallback className="bg-primary/15 text-primary font-bold">
                    {(listing.seller?.name || "SL").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-heading truncate font-bold text-foreground">
                      {listing.seller?.businessName || listing.seller?.name || "Verified Seller"}
                    </p>
                    {listing.seller?.sellerStatus === "approved" && (
                      <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Owner: {listing.seller?.name || "Community Seller"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-2.5 text-sm">
                <span className="text-muted-foreground">Seller Trust Score</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  {listing.seller?.rating ? listing.seller.rating.toFixed(1) : "New"}
                  <span className="text-xs font-normal text-muted-foreground">
                    ({listing.seller?.reviewCount || 0} reviews)
                  </span>
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Reviews */}
          <Card className="rounded-2xl border-border/80">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base font-bold">
                Verified Reviews ({reviews.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {reviews.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No reviews on this listing yet. Reviews are unlocked after verified delivery.
                </p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div key={r._id} className="rounded-xl border border-border/70 p-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">
                          {r.reviewer?.name || "Verified Buyer"}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: r.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
