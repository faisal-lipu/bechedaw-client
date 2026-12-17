"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Home, RefreshCw } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const orderId = searchParams.get("orderId");

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-lg items-center px-4 py-14">
      <Card className="w-full rounded-3xl border-destructive/30 shadow-md">
        <CardContent className="space-y-5 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertCircle className="h-9 w-9" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-heading text-2xl font-extrabold">Payment Failed</h1>
            <p className="text-sm text-muted-foreground">
              {reason || "Your SSLCommerz payment could not be completed or verified."}
            </p>
          </div>
          {orderId && (
            <p className="text-xs font-mono text-muted-foreground">Order ID: {orderId}</p>
          )}
          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard/user/orders"
              className={cn(buttonVariants(), "rounded-xl font-semibold")}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              View Orders &amp; Retry
            </Link>
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "outline" }), "rounded-xl font-semibold")}
            >
              <Home className="mr-2 h-4 w-4" />
              Back Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-muted-foreground">Loading...</div>}>
      <PaymentFailContent />
    </Suspense>
  );
}
