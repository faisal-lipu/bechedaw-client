"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CreditCard,
  PackageCheck,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { ListingCardSkeleton } from "@/components/marketplace/ListingCardSkeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Category, Listing, PaginatedResponse, ReviewItem } from "@/types/marketplace";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create Your Account",
    description:
      "Sign up in seconds as a Buyer to explore deals or register as a Seller for verified listing access.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "List or Browse Goods",
    description:
      "Sellers submit moderated listings while buyers search by price, condition, category, and city.",
    icon: SearchCheck,
  },
  {
    step: "03",
    title: "Pay Securely Online",
    description:
      "Checkout with confidence through Stripe or SSLCommerz with server-side verification—zero risky transfers.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Receive & Review",
    description:
      "Confirm delivery once your item arrives and leave an authentic rating to build community trust.",
    icon: PackageCheck,
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: "Verified Sellers",
    description:
      "Every seller application is reviewed and approved by platform admins before listings go live.",
    icon: ShieldCheck,
  },
  {
    title: "Moderated Listings",
    description:
      "Products go through quality checks so buyers see accurate descriptions, photos, and conditions.",
    icon: CheckCircle2,
  },
  {
    title: "Secure Payments",
    description:
      "Server-verified Stripe and SSLCommerz transactions protect buyers and sellers until delivery is confirmed.",
    icon: CreditCard,
  },
  {
    title: "Community Reviews",
    description:
      "Only buyers with delivered orders can leave one verified review per order—no fake ratings.",
    icon: Star,
  },
  {
    title: "AI Shopping Assistant",
    description:
      "Ask Bechedaw Assistant in natural language to find real, in-stock deals matching your budget.",
    icon: Bot,
  },
];

export function HomeClient() {
  const { user, refreshUser } = useAuth();
  const [featuredListings, setFeaturedListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState<ReviewItem[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    let active = true;

    apiFetch<PaginatedResponse<Listing>>("/listings?featured=true&limit=6")
      .then((res) => {
        if (active) setFeaturedListings(res.items || []);
      })
      .catch(() => {
        if (active) setFeaturedListings([]);
      })
      .finally(() => {
        if (active) setLoadingListings(false);
      });

    apiFetch<Category[]>("/categories")
      .then((res) => {
        if (active) setCategories(res || []);
      })
      .catch(() => {
        if (active) setCategories([]);
      })
      .finally(() => {
        if (active) setLoadingCategories(false);
      });

    apiFetch<ReviewItem[]>("/reviews/testimonials")
      .then((res) => {
        if (active) setTestimonials(res || []);
      })
      .catch(() => {
        if (active) setTestimonials([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleToggleWishlist = async (listingId: string) => {
    if (!user) {
      toast.info("Please sign in to save listings to your wishlist.");
      return;
    }

    try {
      const res = await apiFetch<{ added: boolean }>(`/users/wishlist/${listingId}`, {
        method: "POST",
        authRequired: true,
      });
      toast.success(res.added ? "Saved to wishlist" : "Removed from wishlist");
      await refreshUser();
    } catch (error) {
      toast.error((error as Error).message || "Could not update wishlist.");
    }
  };

  const startSellingHref =
    user?.role === "seller" && user.sellerStatus === "approved"
      ? "/dashboard/seller/listings/create"
      : user?.role === "user"
        ? "/become-seller"
        : "/register?role=sell";

  return (
    <div className="flex flex-col">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-secondary/80 via-background to-background">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6 lg:col-span-7"
          >
            <Badge className="rounded-full bg-primary/10 px-3.5 py-1 text-primary hover:bg-primary/15 border border-primary/20">
              <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
              Bangladesh&apos;s Verified Pre-Owned Marketplace
            </Badge>

            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Buy &amp; Sell Pre-Owned Goods with{" "}
              <span className="text-primary">Real Trust</span> &amp;{" "}
              <span className="text-amber-600">Secure Payments</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Leave behind chaotic social media groups. Bechedaw.com connects verified local
              sellers and smart buyers in one moderated, searchable community marketplace backed by
              Stripe &amp; SSLCommerz protection and AI-assisted discovery.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={startSellingHref}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 rounded-xl px-6 text-base font-semibold shadow-sm",
                )}
              >
                <Store className="mr-2 h-4.5 w-4.5" />
                Start Selling
              </Link>
              <Link
                href="/listings"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 rounded-xl px-6 text-base font-semibold bg-card",
                )}
              >
                Explore Listings
                <ArrowRight className="ml-2 h-4.5 w-4.5" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-border/80 pt-6 max-w-lg">
              <div>
                <p className="font-heading text-2xl font-extrabold text-foreground">100%</p>
                <p className="text-xs text-muted-foreground">Admin-Verified Sellers</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-extrabold text-foreground">SSL</p>
                <p className="text-xs text-muted-foreground">Protected Checkout</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-extrabold text-foreground">24/7</p>
                <p className="text-xs text-muted-foreground">AI Shopping Guide</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-3 shadow-xl">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1000"
                  alt="Trusted community marketplace exchange"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-secondary/70 p-3">
                  <p className="text-xs font-medium text-muted-foreground">Moderation Gate</p>
                  <p className="font-heading mt-0.5 text-sm font-bold text-foreground">
                    Every Listing Checked
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200/70 p-3">
                  <p className="text-xs font-medium text-amber-800">Buyer Protection</p>
                  <p className="font-heading mt-0.5 text-sm font-bold text-amber-950">
                    Verified Delivery Flow
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Featured Listings */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Handpicked Deals
            </span>
            <h2 className="font-heading mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Featured Listings
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Moderated pre-owned picks from approved community sellers.
            </p>
          </div>
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-xl self-start sm:self-auto",
            )}
          >
            View All Listings
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>

        {loadingListings ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <ListingCardSkeleton key={idx} />
            ))}
          </div>
        ) : featuredListings.length === 0 ? (
          <Card className="rounded-2xl border-dashed py-14 text-center">
            <CardContent className="space-y-3">
              <p className="font-heading text-lg font-bold">No featured listings right now</p>
              <p className="text-sm text-muted-foreground">
                Explore the full marketplace to browse all approved listings.
              </p>
              <Link href="/listings" className={cn(buttonVariants(), "rounded-xl")}>
                Browse Marketplace
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredListings.map((listing, idx) => (
              <ListingCard
                key={listing._id}
                listing={listing}
                index={idx}
                isWishlisted={Boolean(user?.wishlist?.includes(listing._id))}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        )}
      </section>

      {/* 3. How Bechedaw.com Works */}
      <section className="border-y border-border/70 bg-muted/35 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Simple &amp; Transparent
            </p>
            <h2 className="font-heading mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              How Bechedaw.com Works
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Four structured steps from listing or discovery to verified delivery.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.08 }}
                >
                  <Card className="h-full rounded-2xl border-border/80 bg-card transition-shadow hover:shadow-md">
                    <CardContent className="flex h-full flex-col gap-3 p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-heading text-2xl font-extrabold text-muted-foreground/35">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="font-heading text-lg font-bold">{item.title}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Popular Categories */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Explore by Department
            </p>
            <h2 className="font-heading mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Popular Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "rounded-xl self-start sm:self-auto text-primary",
            )}
          >
            All Categories
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Link>
        </div>

        {loadingCategories ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-44 rounded-2xl" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active categories found.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                href={`/categories/${cat._id}`}
                className="group relative flex h-44 overflow-hidden rounded-2xl border border-border/80 bg-slate-900 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover opacity-70 transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-xl font-bold">{cat.name}</h3>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium backdrop-blur-xs">
                      {cat.listingCount ?? 0} items
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-200">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 5. Why Choose Bechedaw.com? */}
      <section className="border-t border-border/70 bg-secondary/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Built for Accountability
            </p>
            <h2 className="font-heading mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Why Choose Bechedaw.com?
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_CHOOSE_ITEMS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <Card
                  key={benefit.title}
                  className="h-full rounded-2xl border-border/80 bg-card transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <CardContent className="flex h-full flex-col gap-3 p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-base font-bold">{benefit.title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {benefit.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Dynamic Customer Testimonials */}
      {testimonials.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Verified Buyer Feedback
            </p>
            <h2 className="font-heading mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Trusted by Our Community
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.slice(0, 3).map((review) => (
              <Card key={review._id} className="h-full rounded-2xl border-border/80 bg-card">
                <CardContent className="flex h-full flex-col justify-between gap-4 p-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-foreground">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {review.reviewer?.name || "Verified Buyer"}
                    </span>
                    <span className="truncate max-w-[160px]">
                      {review.listing?.title || "Completed Order"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* 7. Start Selling CTA */}
      <section className="mx-auto mb-16 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-foreground shadow-lg sm:px-12 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
              Turn Unused Gear into Instant Earnings
            </h2>
            <p className="text-sm text-primary-foreground/85 sm:text-base">
              Apply for verified seller access today. Reach thousands of serious buyers across
              Bangladesh with secure online payments.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-0">
            <Link
              href={startSellingHref}
              className={cn(
                buttonVariants({ size: "lg", variant: "secondary" }),
                "h-12 rounded-xl px-6 font-bold text-primary",
              )}
            >
              Become a Verified Seller
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
