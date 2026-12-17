import Link from "next/link";
import { Bot, CheckCircle2, CreditCard, ShieldCheck, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const PILLARS = [
  {
    title: "Verified Seller Onboarding",
    description:
      "Every seller submits identity and store information reviewed by our moderation team before gaining listing access.",
    icon: ShieldCheck,
  },
  {
    title: "Moderated Product Catalog",
    description:
      "Listings pass admin approval so buyers only see accurate descriptions, honest conditions, and transparent pricing.",
    icon: CheckCircle2,
  },
  {
    title: "Protected Online Payments",
    description:
      "Transactions run through Stripe and SSLCommerz with server-side amount verification—replacing risky manual cash transfers.",
    icon: CreditCard,
  },
  {
    title: "AI-Assisted Discovery",
    description:
      "Bechedaw Assistant helps shoppers discover real, verified inventory matching their exact budget and city.",
    icon: Bot,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">About Bechedaw.com</p>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
          Bringing Trust &amp; Structure to Community Resale
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Buying and selling pre-owned goods through unverified chat threads and social groups often
          leads to scams, missing details, and unsafe payments. Bechedaw.com replaces that chaos
          with a centralized, role-based marketplace built for accountability.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="rounded-2xl border-border/80">
              <CardContent className="flex gap-4 p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-heading text-lg font-bold">{item.title}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-14 rounded-3xl border border-border bg-secondary/45 p-8 text-center sm:p-10">
        <Users className="mx-auto h-10 w-10 text-primary" />
        <h2 className="font-heading mt-3 text-2xl font-extrabold">
          Join the Circular Economy in Bangladesh
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
          Give quality electronics, furniture, books, and gear a second life while trading safely
          with neighbors across Dhaka, Chattogram, Sylhet, Rajshahi, and Khulna.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/listings" className={cn(buttonVariants({ size: "lg" }), "rounded-xl")}>
            Browse Marketplace
          </Link>
          <Link
            href="/register?role=sell"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-xl bg-card")}
          >
            Become a Seller
          </Link>
        </div>
      </div>
    </div>
  );
}
