"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Ban, ShoppingBag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-lg items-center px-4 py-14">
      <Card className="w-full rounded-3xl border-amber-200 shadow-md">
        <CardContent className="space-y-5 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <Ban className="h-9 w-9" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-heading text-2xl font-extrabold">Payment Cancelled</h1>
            <p className="text-sm text-muted-foreground">
              You cancelled the SSLCommerz checkout session. No charges were made.
            </p>
          </div>
          {orderId && (
            <p className="text-xs font-mono text-muted-foreground">Order ID: {orderId}</p>
          )}
          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
            <Link href="/listings" className={cn(buttonVariants(), "rounded-xl font-semibold")}>
              <ShoppingBag className="mr-2 h-4 w-4" />
              Browse Marketplace
            </Link>
            <Link
              href="/dashboard/user/orders"
              className={cn(buttonVariants({ variant: "outline" }), "rounded-xl font-semibold")}
            >
              My Orders
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-muted-foreground">Loading...</div>}>
      <PaymentCancelContent />
    </Suspense>
  );
}
