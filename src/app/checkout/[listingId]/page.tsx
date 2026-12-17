"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CreditCard, Loader2, Lock, MapPin, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT, getConditionMeta } from "@/lib/format";
import {
  fetchPaymentMethods,
  getPaymentMethodLabel,
  initiateOrderPayment,
  resolveDefaultPaymentMethod,
  type AvailablePaymentMethods,
  type PaymentMethod,
} from "@/lib/payment";
import { cn } from "@/lib/utils";
import type { Listing, OrderItem } from "@/types/marketplace";

export default function CheckoutPage() {
  const params = useParams<{ listingId: string }>();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loadingListing, setLoadingListing] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [availableMethods, setAvailableMethods] = useState<AvailablePaymentMethods>({
    stripe: true,
    sslcommerz: false,
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("stripe");

  const [fullNameInput, setFullNameInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [streetInput, setStreetInput] = useState<string | null>(null);
  const [city, setCity] = useState("Dhaka");
  const [postalCode, setPostalCode] = useState("");

  const fullName = fullNameInput ?? user?.name ?? "";
  const phone = phoneInput ?? user?.phone ?? "";
  const street = streetInput ?? user?.address ?? "";

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?redirect=/checkout/${params?.listingId}`);
    }
  }, [user, authLoading, params?.listingId, router]);

  useEffect(() => {
    let active = true;
    fetchPaymentMethods().then((methods) => {
      if (!active) return;
      setAvailableMethods(methods);
      setPaymentMethod(resolveDefaultPaymentMethod(methods));
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!params?.listingId) return;
    let active = true;
    apiFetch<Listing>(`/listings/${params.listingId}`, { optionalAuth: true })
      .then((res) => {
        if (active) setListing(res);
      })
      .catch((error) => {
        if (active) {
          toast.error((error as Error).message || "Listing unavailable for checkout.");
          setListing(null);
        }
      })
      .finally(() => {
        if (active) setLoadingListing(false);
      });

    return () => {
      active = false;
    };
  }, [params?.listingId]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;

    if (fullName.trim().length < 2 || phone.trim().length < 6 || street.trim().length < 4 || city.trim().length < 2) {
      toast.error("Please complete all required shipping address fields.");
      return;
    }

    setSubmitting(true);
    try {
      const order = await apiFetch<OrderItem>("/orders", {
        method: "POST",
        authRequired: true,
        body: JSON.stringify({
          listingId: listing._id,
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            street: street.trim(),
            city: city.trim(),
            postalCode: postalCode.trim(),
          },
        }),
      });

      const { method, session } = await initiateOrderPayment(order._id, paymentMethod);
      toast.success(`Redirecting to ${getPaymentMethodLabel(method)} secure checkout...`);
      window.location.href = session.gatewayUrl;
    } catch (error) {
      const message = (error as Error).message || "Could not start payment session.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loadingListing) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="h-96 rounded-2xl lg:col-span-7" />
          <Skeleton className="h-72 rounded-2xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <h1 className="font-heading text-2xl font-bold">Item Unavailable</h1>
        <p className="text-sm text-muted-foreground">
          This listing could not be loaded or is no longer available for purchase.
        </p>
        <Link href="/listings" className={cn(buttonVariants(), "rounded-xl")}>
          Browse Other Listings
        </Link>
      </div>
    );
  }

  const isOwnListing = user?.id === listing.sellerId;
  const isAvailable = ["approved", "active"].includes(listing.status);
  const conditionMeta = getConditionMeta(listing.condition);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href={`/listings/${listing._id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Listing Details
        </Link>
      </div>

      <h1 className="font-heading mb-6 text-3xl font-extrabold tracking-tight">Secure Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-12">
        <Card className="rounded-2xl border-border/80 lg:col-span-7">
          <CardHeader>
            <CardTitle className="font-heading text-xl font-bold">Shipping Details</CardTitle>
            <CardDescription>
              Confirm where the seller should deliver your pre-owned item.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isOwnListing || !isAvailable ? (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {isOwnListing
                  ? "You cannot purchase your own listing."
                  : `This listing is currently "${listing.status}" and cannot be purchased.`}
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="ship-name" className="text-sm font-medium">
                      Full Name
                    </label>
                    <Input
                      id="ship-name"
                      value={fullName}
                      onChange={(e) => setFullNameInput(e.target.value)}
                      required
                      className="h-10 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="ship-phone" className="text-sm font-medium">
                      Phone Number
                    </label>
                    <Input
                      id="ship-phone"
                      placeholder="017XXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      required
                      className="h-10 rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ship-street" className="text-sm font-medium">
                    Street Address / Area
                  </label>
                  <Input
                    id="ship-street"
                    placeholder="House, Road, Block / Sector"
                    value={street}
                    onChange={(e) => setStreetInput(e.target.value)}
                    required
                    className="h-10 rounded-xl"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="ship-city" className="text-sm font-medium">
                      City
                    </label>
                    <Input
                      id="ship-city"
                      placeholder="Dhaka"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      className="h-10 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="ship-postal" className="text-sm font-medium">
                      Postal Code <span className="text-xs text-muted-foreground">(optional)</span>
                    </label>
                    <Input
                      id="ship-postal"
                      placeholder="1212"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="h-10 rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-sm font-medium">Payment Method</span>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {(
                      [
                        {
                          id: "stripe" as const,
                          title: "Stripe",
                          subtitle: availableMethods.stripe
                            ? "Card checkout (Visa / Mastercard)"
                            : "Add STRIPE_SECRET_KEY in server .env",
                          configured: availableMethods.stripe,
                        },
                        {
                          id: "sslcommerz" as const,
                          title: "SSLCommerz",
                          subtitle: availableMethods.sslcommerz
                            ? "bKash, Nagad, Cards (BD)"
                            : "Add SSLCommerz sandbox keys",
                          configured: availableMethods.sslcommerz,
                        },
                      ] as const
                    ).map((option) => {
                      const active = paymentMethod === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setPaymentMethod(option.id)}
                          className={cn(
                            "flex items-start justify-between rounded-xl border p-3 text-left transition-all",
                            active
                              ? "border-primary bg-primary/5 ring-1 ring-primary"
                              : "border-border hover:border-primary/40",
                          )}
                        >
                          <div>
                            <p className="text-sm font-semibold">{option.title}</p>
                            <p className="text-xs text-muted-foreground">{option.subtitle}</p>
                          </div>
                          {option.configured && (
                            <Badge variant="secondary" className="text-[10px]">
                              Ready
                            </Badge>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 flex items-start gap-2.5">
                  <Lock className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
                  <span>
                    Final price is verified strictly from our server database before initializing
                    your {getPaymentMethodLabel(paymentMethod)} payment session.
                  </span>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="h-12 w-full rounded-xl text-base font-bold"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4.5 w-4.5 animate-spin" />
                      Connecting to {getPaymentMethodLabel(paymentMethod)}...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4.5 w-4.5" />
                      Pay {formatBDT(listing.price)} via {getPaymentMethodLabel(paymentMethod)}
                    </>
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card className="h-fit rounded-2xl border-border/80 lg:col-span-5">
          <CardHeader>
            <CardTitle className="font-heading text-lg font-bold">Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={listing.images?.[0] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400"}
                alt={listing.title}
                className="h-20 w-20 shrink-0 rounded-xl object-cover border border-border"
              />
              <div className="min-w-0 space-y-1">
                <h2 className="font-heading line-clamp-2 text-sm font-bold">{listing.title}</h2>
                <Badge variant="outline" className={`border text-[11px] ${conditionMeta.className}`}>
                  {conditionMeta.label}
                </Badge>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 text-amber-600" />
                  {listing.location}
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-border/70 pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Item Price</span>
                <span>{formatBDT(listing.price)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Platform Protection Fee</span>
                <span className="text-emerald-700 font-medium">Included</span>
              </div>
              <div className="flex justify-between border-t border-border/70 pt-3 text-base font-extrabold">
                <span>Total Payable</span>
                <span className="text-primary font-heading text-xl">{formatBDT(listing.price)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
              <span>Seller: {listing.seller?.businessName || listing.seller?.name || "Verified Seller"}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
