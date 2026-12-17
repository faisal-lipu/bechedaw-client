"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, PackageCheck, ShoppingBag } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const orderId = searchParams.get("orderId");
  const tranId = searchParams.get("tranId");

  const orderHref =
    user?.role === "seller"
      ? "/dashboard/seller/purchases"
      : orderId
        ? `/dashboard/user/orders/${orderId}`
        : "/dashboard/user/orders";

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-lg items-center px-4 py-14">
      <Card className="w-full rounded-3xl border-emerald-200 bg-card shadow-md">
        <CardContent className="space-y-5 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-heading text-2xl font-extrabold text-foreground">
              Payment Successful!
            </h1>
            <p className="text-sm text-muted-foreground">
              Your transaction has been verified on our server and your order is now confirmed.
            </p>
          </div>

          {(orderId || tranId) && (
            <div className="rounded-xl border border-border bg-muted/40 p-4 text-left text-xs space-y-1.5">
              {tranId && (
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Transaction ID:</span>
                  <span className="font-mono font-semibold text-foreground">{tranId}</span>
                </div>
              )}
              {orderId && (
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Order ID:</span>
                  <span className="font-mono font-semibold text-foreground">{orderId}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
            <Link href={orderHref} className={cn(buttonVariants(), "rounded-xl font-semibold")}>
              <PackageCheck className="mr-2 h-4 w-4" />
              View My Order
            </Link>
            <Link
              href="/listings"
              className={cn(buttonVariants({ variant: "outline" }), "rounded-xl font-semibold")}
            >
              <ShoppingBag className="mr-2 h-4 w-4" />
              Continue Shopping
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-muted-foreground">Loading...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
