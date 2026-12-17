import { Badge } from "@/components/ui/badge";

const STYLE_MAP: Record<string, string> = {
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  active: "bg-emerald-100 text-emerald-800 border-emerald-200",
  paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  confirmed: "bg-teal-100 text-teal-800 border-teal-200",
  shipped: "bg-sky-100 text-sky-800 border-sky-200",
  sold: "bg-indigo-100 text-indigo-800 border-indigo-200",
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  unpaid: "bg-amber-100 text-amber-800 border-amber-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
  failed: "bg-rose-100 text-rose-800 border-rose-200",
  cancelled: "bg-slate-200 text-slate-700 border-slate-300",
  refunded: "bg-purple-100 text-purple-800 border-purple-200",
};

export function StatusBadge({ status }: { status?: string | null }) {
  const normalized = (status || "pending").toLowerCase();
  const styles = STYLE_MAP[normalized] || "bg-muted text-muted-foreground border-border";

  return (
    <Badge variant="outline" className={`border capitalize font-semibold ${styles}`}>
      {normalized}
    </Badge>
  );
}
