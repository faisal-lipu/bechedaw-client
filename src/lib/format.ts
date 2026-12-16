import type { ListingCondition } from "@/types/marketplace";

/**
 * Formats a numeric price in Bangladeshi Taka (BDT).
 */
export function formatBDT(amount: number): string {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
}

/**
 * Returns a human-readable label and Tailwind badge classes for listing conditions.
 */
export function getConditionMeta(condition: ListingCondition) {
  switch (condition) {
    case "new":
      return { label: "Brand New", className: "bg-emerald-100 text-emerald-800 border-emerald-200" };
    case "like-new":
      return { label: "Like New", className: "bg-teal-100 text-teal-800 border-teal-200" };
    case "refurbished":
      return { label: "Refurbished", className: "bg-sky-100 text-sky-800 border-sky-200" };
    case "used":
    default:
      return { label: "Used", className: "bg-amber-100 text-amber-800 border-amber-200" };
  }
}

export function formatDate(dateString?: string): string {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
