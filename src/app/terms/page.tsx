import { Card, CardContent } from "@/components/ui/card";

const TERMS_SECTIONS = [
  {
    title: "1. Seller Verification & Account Eligibility",
    body: "All sellers must register or apply via Become a Seller with accurate business details and identification. Only admin-approved sellers may publish listings on Bechedaw.com.",
  },
  {
    title: "2. Listing Moderation Standards",
    body: "Every new listing enters a pending moderation queue. Prohibited, counterfeit, stolen, or misleading items are rejected and may result in account suspension.",
  },
  {
    title: "3. Secure Payments & Refunds",
    body: "All online payments are processed securely through Stripe or SSLCommerz and verified server-side. Prices are enforced from database records. Refunds for eligible disputes are managed by platform administrators.",
  },
  {
    title: "4. Delivery Confirmation & Reviews",
    body: "Buyers confirm delivery once goods are received in the agreed condition. Only buyers with verified delivered orders may submit one review per order.",
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Legal &amp; Safety</p>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">
          Terms of Service &amp; Marketplace Policy
        </h1>
        <p className="text-sm text-muted-foreground">
          Last updated: December 2026 — Guidelines keeping Bechedaw.com safe for all members.
        </p>
      </div>

      <div className="space-y-4">
        {TERMS_SECTIONS.map((sec) => (
          <Card key={sec.title} className="rounded-2xl border-border/80">
            <CardContent className="space-y-2 p-6">
              <h2 className="font-heading text-lg font-bold">{sec.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{sec.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
