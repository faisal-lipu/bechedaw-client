import { jsPDF } from "jspdf";
import { formatDate } from "@/lib/format";
import type { OrderItem } from "@/types/marketplace";

/**
 * Generates and downloads a formatted PDF payment receipt for a paid order.
 */
export function downloadOrderReceipt(order: OrderItem) {
  const doc = new jsPDF();

  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, 210, 34, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Bechedaw.com", 18, 17);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Official Verified Payment Receipt", 18, 25);

  doc.setTextColor(20, 24, 31);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Receipt Details", 18, 48);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const rows: Array<[string, string]> = [
    ["Order ID:", order._id],
    ["Transaction ID:", order.payment?.transactionId || "N/A"],
    ["Payment Method:", (order.payment?.method || "Online Gateway").toUpperCase()],
    ["Payment Status:", order.paymentStatus.toUpperCase()],
    ["Order Status:", order.status.toUpperCase()],
    ["Order Date:", formatDate(order.createdAt)],
    ["Item:", order.listing?.title || order.listingSnapshot?.title || "Marketplace Item"],
    ["Buyer:", order.buyer?.name || order.shippingAddress.fullName],
    ["Seller:", order.seller?.businessName || order.seller?.name || "Verified Seller"],
    [
      "Shipping Address:",
      `${order.shippingAddress.street}, ${order.shippingAddress.city} ${order.shippingAddress.postalCode || ""}`.trim(),
    ],
  ];

  let y = 58;
  for (const [label, value] of rows) {
    doc.setFont("helvetica", "bold");
    doc.text(label, 18, y);
    doc.setFont("helvetica", "normal");
    const wrapped = doc.splitTextToSize(value, 125);
    doc.text(wrapped, 65, y);
    y += Math.max(8, wrapped.length * 6);
  }

  doc.setDrawColor(210, 215, 220);
  doc.line(18, y + 4, 192, y + 4);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(15, 118, 110);
  doc.text(`Total Paid: BDT ${Number(order.amount || 0).toLocaleString("en-US")}`, 18, y + 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 110, 120);
  doc.text(
    "This receipt was generated electronically by Bechedaw.com after server-side payment verification.",
    18,
    275,
  );

  doc.save(`Bechedaw-Receipt-${order._id.slice(-8)}.pdf`);
}
