import type { Invoice, InvoiceService } from "@/backend";
import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Format a number as Indian currency: ₹1,00,000 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Format ISO/date-string to "15 Jan 2025" */
export function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Format ISO/date-string to "15 Jan" */
export function formatDateShort(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

/** Get uppercase initials from a name: "Sarah Johnson" → "SJ" */
export function getInitials(name: string): string {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/** Build a WhatsApp deep-link URL */
export function generateWhatsAppLink(phone: string, message: string): string {
  const clean = phone.replace(/[^0-9+]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

/**
 * Generate invoice number in YYYY-MM-XXXX format.
 * e.g. "2026-06-0001"
 */
export function formatInvoiceNumber(raw: string): string {
  // If raw already looks like YYYY-MM-XXXX, return as-is
  if (/^\d{4}-\d{2}-\d{4}$/.test(raw)) return raw;
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  // Try to extract trailing numeric portion
  const numPart = raw.replace(/\D/g, "").slice(-4).padStart(4, "0") || "0001";
  return `${yyyy}-${mm}-${numPart}`;
}

/** Auto-calc subtotal, GST amount and grand total from services */
export function computeAutoCalc(
  services: Array<{ total: number }>,
  gstPercent = 0,
): { subtotal: number; gstAmount: number; grandTotal: number } {
  const subtotal = services.reduce((s, r) => s + r.total, 0);
  const gstAmount = subtotal * (gstPercent / 100);
  return { subtotal, gstAmount, grandTotal: subtotal + gstAmount };
}

/**
 * Minimum required advance = MAX(50% of grandTotal, ₹20,000)
 */
export function getMinimumAdvance(grandTotal: number): number {
  return Math.max(grandTotal * 0.5, 20000);
}

/**
 * Balance due = grandTotal - advance - sum of payments
 */
export function getBalanceDue(
  grandTotal: number,
  advance: number,
  payments: Array<{ amount: number }>,
): number {
  const totalPaid = payments.reduce((s, p) => s + p.amount, 0);
  return grandTotal - advance - totalPaid;
}

export type DeliveryStageType =
  | "RAW_BACKUP"
  | "SELECTION_PENDING"
  | "EDITING"
  | "ALBUM_DESIGNING"
  | "PRINTING"
  | "READY"
  | "DELIVERED";

const DELIVERY_STAGE_ORDER: DeliveryStageType[] = [
  "RAW_BACKUP",
  "SELECTION_PENDING",
  "EDITING",
  "ALBUM_DESIGNING",
  "PRINTING",
  "READY",
  "DELIVERED",
];

const DELIVERY_STAGE_LABELS: Record<DeliveryStageType, string> = {
  RAW_BACKUP: "Raw Backup",
  SELECTION_PENDING: "Selection Pending",
  EDITING: "Editing",
  ALBUM_DESIGNING: "Album Designing",
  PRINTING: "Printing",
  READY: "Ready",
  DELIVERED: "Delivered",
};

export function getDeliveryStageProgress(stage: string): number {
  const idx = DELIVERY_STAGE_ORDER.indexOf(stage as DeliveryStageType);
  if (idx < 0) return 0;
  return Math.round(((idx + 1) / DELIVERY_STAGE_ORDER.length) * 100);
}

export function getDeliveryStageLabel(stage: string): string {
  return DELIVERY_STAGE_LABELS[stage as DeliveryStageType] ?? stage;
}

export function computeInvoiceBalance(
  invoice: Invoice,
  gstPercentage = 18,
): number {
  const totalPaid = invoice.paymentHistory.reduce(
    (sum, p) => sum + p.amount,
    0,
  );
  const discounted = invoice.dealAmount - (invoice.discount ?? 0);
  const extraChargesTotal = (invoice.packageExtraCharges ?? []).reduce(
    (sum, c) => sum + Number(c.extraTotal),
    0,
  );
  const subtotal = discounted + extraChargesTotal;
  const gstAmount =
    invoice.gstEnabled && gstPercentage > 0
      ? subtotal * (gstPercentage / 100)
      : 0;
  return subtotal + gstAmount - totalPaid;
}

export type PaymentStatus = "paid" | "partial" | "pending" | "overdue";

export function getPaymentStatus(invoice: Invoice): PaymentStatus {
  const balance = computeInvoiceBalance(invoice);
  if (balance <= 0) return "paid";
  const totalPaid = invoice.paymentHistory.reduce(
    (sum, p) => sum + p.amount,
    0,
  );
  if (totalPaid > 0) return "partial";
  if (invoice.eventStartDate) {
    const eventDate = new Date(invoice.eventStartDate);
    if (!Number.isNaN(eventDate.getTime()) && eventDate < new Date())
      return "overdue";
  }
  return "pending";
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "paid":
      return "bg-green-100 text-green-700 border-green-200";
    case "partial":
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    case "pending":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "overdue":
      return "bg-red-100 text-red-700 border-red-200";
    case "active":
      return "bg-green-100 text-green-700 border-green-200";
    case "cancelled":
      return "bg-muted text-muted-foreground border-border";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

// Re-export InvoiceService for convenience
export type { InvoiceService };
