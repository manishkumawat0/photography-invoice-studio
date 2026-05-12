import AppLayout from "@/components/layout/AppLayout";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { backendApi, useBackend } from "@/lib/backend";
import {
  computeInvoiceBalance,
  formatCurrency,
  formatDate,
  generateWhatsAppLink,
  getDeliveryStageLabel,
  getDeliveryStageProgress,
  getInitials,
  getPaymentStatus,
  getStatusColor,
} from "@/lib/utils";
import { useStudioStore } from "@/stores/useStudioStore";
import type { AddPaymentRequest, Invoice, PaymentRecord } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  MessageCircle,
  Pencil,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

/* A4 print styles */
if (
  typeof document !== "undefined" &&
  !document.getElementById("invoice-print-style")
) {
  const style = document.createElement("style");
  style.id = "invoice-print-style";
  style.textContent = `
    @media print {
      * { -webkit-print-color-adjust: exact !important; color-adjust: exact !important; }
      body > * { display: none !important; }
      #invoice-print-area { display: block !important; }
      #invoice-print-area {
        position: fixed; top: 0; left: 0;
        width: 210mm; min-height: 297mm;
        padding: 12mm 15mm;
        background: #fff !important; color: #000 !important;
        font-family: Arial, sans-serif;
      }
      @page { size: A4; margin: 0; }
    }
    @media screen { #invoice-print-area { display: none; } }
  `;
  document.head.appendChild(style);
}

export default function InvoiceDetailPage() {
  const { invoiceId } = useParams({ strict: false }) as { invoiceId: string };
  const navigate = useNavigate();
  const { actor, isFetching } = useBackend();
  const queryClient = useQueryClient();
  const studioProfile = useStudioStore((s) => s.studioProfile);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentRecord | null>(
    null,
  );
  const [deletingPaymentId, setDeletingPaymentId] = useState<string | null>(
    null,
  );

  const { data: invoice, isLoading } = useQuery<Invoice | null>({
    queryKey: ["invoice", invoiceId],
    queryFn: async () => {
      if (!actor) return null;
      return backendApi.invoices.get(actor, invoiceId);
    },
    enabled: !!actor && !isFetching && !!invoiceId,
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return backendApi.invoices.delete(actor, invoiceId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success("Invoice deleted");
      navigate({ to: "/invoices" });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      if (!actor || !invoice) throw new Error("Not connected");
      return backendApi.invoices.update(actor, {
        ...invoice,
        id: invoice.id,
        status: "cancelled",
        deliveryNotes: invoice.deliveryNotes ?? "",
        deliveryEditorId: invoice.deliveryEditorId ?? "",
        deliveryDueDate: invoice.deliveryDueDate ?? "",
        deliveryStage: invoice.deliveryStage ?? "",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice", invoiceId] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success("Booking cancelled");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deletePaymentMutation = useMutation({
    mutationFn: async (paymentId: string) => {
      if (!actor || !invoice) throw new Error("Not connected");
      const updated = {
        ...invoice,
        paymentHistory: invoice.paymentHistory.filter(
          (p) => p.id !== paymentId,
        ),
        deliveryNotes: invoice.deliveryNotes ?? "",
        deliveryEditorId: invoice.deliveryEditorId ?? "",
        deliveryDueDate: invoice.deliveryDueDate ?? "",
        deliveryStage: invoice.deliveryStage ?? "",
      };
      return backendApi.invoices.update(actor, updated);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice", invoiceId] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      setDeletingPaymentId(null);
      toast.success("Payment removed");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const editPaymentMutation = useMutation({
    mutationFn: async (updated: PaymentRecord) => {
      if (!actor || !invoice) throw new Error("Not connected");
      const updatedInvoice = {
        ...invoice,
        paymentHistory: invoice.paymentHistory.map((p) =>
          p.id === updated.id ? updated : p,
        ),
        deliveryNotes: invoice.deliveryNotes ?? "",
        deliveryEditorId: invoice.deliveryEditorId ?? "",
        deliveryDueDate: invoice.deliveryDueDate ?? "",
        deliveryStage: invoice.deliveryStage ?? "",
      };
      return backendApi.invoices.update(actor, updatedInvoice);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice", invoiceId] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      setEditingPayment(null);
      toast.success("Payment updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </AppLayout>
    );
  }

  if (!invoice) {
    return (
      <AppLayout>
        <div className="max-w-4xl mx-auto text-center py-20">
          <h3 className="text-xl font-display font-bold text-foreground">
            Invoice not found
          </h3>
          <Button
            className="mt-4"
            onClick={() => navigate({ to: "/invoices" })}
          >
            Back to Invoices
          </Button>
        </div>
      </AppLayout>
    );
  }

  const _balance = computeInvoiceBalance(invoice);
  const payStatus = getPaymentStatus(invoice);
  const subtotal = invoice.dealAmount - (invoice.discount ?? 0);
  const gstPct =
    invoice.gstEnabled && studioProfile?.gstPercentage
      ? studioProfile.gstPercentage
      : 0;
  const gstAmount = subtotal * (gstPct / 100);
  const extraChargesTotal = (invoice.packageExtraCharges ?? []).reduce(
    (sum, c) => sum + Number(c.extraTotal),
    0,
  );
  const grandTotal = subtotal + extraChargesTotal + gstAmount;
  const totalPaid = invoice.paymentHistory.reduce((s, p) => s + p.amount, 0);
  const pendingBalance = grandTotal - totalPaid;
  const deliveryProgress = invoice.deliveryStage
    ? getDeliveryStageProgress(invoice.deliveryStage)
    : 0;

  const whatsappMsg = [
    `*Invoice ${invoice.invoiceNumber}* from ${
      studioProfile?.studioName ?? "Photography Studio"
    }`,
    `Client: ${invoice.clientName}`,
    `Event: ${invoice.eventType}`,
    invoice.eventStartDate ? `Date: ${formatDate(invoice.eventStartDate)}` : "",
    `Grand Total: ${formatCurrency(grandTotal)}`,
    `Amount Paid: ${formatCurrency(totalPaid)}`,
    `Balance Due: ${formatCurrency(pendingBalance)}`,
    invoice.installments && invoice.installments.length > 0
      ? `\n*Payment Schedule:*\n${invoice.installments
          .map(
            (inst) =>
              `${inst.title}: ${formatCurrency(inst.amount)} due ${
                inst.dueDate ? formatDate(inst.dueDate) : "TBD"
              } \u2014 ${inst.paid ? "\u2705 Paid" : "\u23f3 Pending"}`,
          )
          .join("\n")}`
      : "",
    "\nPlease confirm payment at your earliest convenience.",
  ]
    .filter(Boolean)
    .join("\n");

  function handleDownloadPdf() {
    toast.info("Opening print dialog \u2014 choose 'Save as PDF' to download.");
    setTimeout(() => window.print(), 300);
  }

  function handleWhatsApp() {
    const link = generateWhatsAppLink(invoice?.whatsapp || "", whatsappMsg);
    window.open(link, "_blank");
    toast.success(
      "WhatsApp opened with invoice summary. To share the PDF, download it first using the Download PDF button.",
      { duration: 6000 },
    );
  }

  return (
    <AppLayout>
      <div
        data-ocid="invoice_detail.page"
        className="max-w-4xl mx-auto space-y-6 pb-12"
      >
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="gap-1"
              data-ocid="invoice_detail.back_button"
              onClick={() => navigate({ to: "/invoices" })}
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-mono font-bold text-foreground">
                  {invoice.invoiceNumber}
                </h2>
                <Badge
                  variant="outline"
                  className={`text-xs border capitalize ${getStatusColor(payStatus)}`}
                >
                  {payStatus}
                </Badge>
                {invoice.status === "cancelled" && (
                  <Badge
                    variant="outline"
                    className="text-xs border bg-muted text-muted-foreground"
                  >
                    Cancelled
                  </Badge>
                )}
                {invoice.deliveryStage && (
                  <Badge variant="secondary" className="text-xs">
                    {getDeliveryStageLabel(invoice.deliveryStage)}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                {invoice.eventType} \u2022 {invoice.clientName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              data-ocid="invoice_detail.add_payment_button"
              onClick={() => setShowPaymentModal(true)}
            >
              <Plus className="w-4 h-4" /> Add Payment
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              data-ocid="invoice_detail.edit_button"
              onClick={() => navigate({ to: `/invoices/${invoice.id}/edit` })}
            >
              <Pencil className="w-4 h-4" /> Edit
            </Button>
            {invoice.status !== "cancelled" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5 text-yellow-600 border-yellow-300"
                data-ocid="invoice_detail.cancel_button"
                onClick={() => cancelMutation.mutate()}
                disabled={cancelMutation.isPending}
              >
                <XCircle className="w-4 h-4" /> Cancel Booking
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-destructive border-destructive/30"
              data-ocid="invoice_detail.delete_button"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="w-4 h-4" /> Delete
            </Button>
          </div>
        </div>

        {/* Printable invoice card */}
        <div
          id="print-invoice"
          className="bg-card border border-border rounded-xl overflow-hidden print:border-0 print:rounded-none print:shadow-none"
        >
          {/* Studio header */}
          <div className="bg-primary px-6 py-5 print:bg-transparent print:border-b-2 print:border-primary">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {studioProfile?.logoUrl ? (
                  <img
                    src={studioProfile.logoUrl}
                    alt="Studio Logo"
                    className="w-14 h-14 rounded-xl object-cover bg-white/20"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
                    <Building2 className="w-7 h-7 text-white" />
                  </div>
                )}
                <div>
                  <h1 className="text-xl font-display font-bold text-white">
                    {studioProfile?.studioName ?? "Photography Studio"}
                  </h1>
                  <p className="text-white/70 text-sm">
                    {studioProfile?.address}
                  </p>
                  <p className="text-white/70 text-sm">
                    {studioProfile?.mobile}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono font-bold text-2xl text-white">
                  {invoice.invoiceNumber}
                </p>
                {studioProfile?.gstNumber && (
                  <p className="text-white/70 text-xs mt-1">
                    GST: {studioProfile.gstNumber}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Client & Event info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Client Details
                </h4>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                    {getInitials(invoice.clientName)}
                  </div>
                  <p className="font-semibold text-foreground text-lg">
                    {invoice.clientName}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {invoice.whatsapp}
                </p>
                {invoice.alternatePhone && (
                  <p className="text-sm text-muted-foreground">
                    {invoice.alternatePhone}
                  </p>
                )}
                {invoice.address && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {invoice.address}
                  </p>
                )}
                {invoice.city && (
                  <p className="text-sm text-muted-foreground">
                    {invoice.city}
                  </p>
                )}
              </div>
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Event Details
                </h4>
                <Badge className="mb-2">{invoice.eventType}</Badge>
                {invoice.packageName && (
                  <p className="text-sm text-foreground mb-1">
                    <span className="text-muted-foreground">Package:</span>{" "}
                    {invoice.packageName}
                  </p>
                )}
                {invoice.eventStartDate && (
                  <p className="text-sm text-foreground">
                    <span className="text-muted-foreground">From:</span>{" "}
                    {formatDate(invoice.eventStartDate)}
                  </p>
                )}
                {invoice.eventEndDate &&
                  invoice.eventEndDate !== invoice.eventStartDate && (
                    <p className="text-sm text-foreground">
                      <span className="text-muted-foreground">To:</span>{" "}
                      {formatDate(invoice.eventEndDate)}
                    </p>
                  )}
                {invoice.venueName && (
                  <p className="text-sm text-foreground mt-1">
                    <span className="text-muted-foreground">Venue:</span>{" "}
                    {invoice.venueName}
                  </p>
                )}
              </div>
            </div>

            {/* Wedding programs */}
            {invoice.weddingPrograms && invoice.weddingPrograms.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Wedding Programs
                </h4>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Program
                        </th>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Date
                        </th>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Time
                        </th>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground hidden sm:table-cell">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {invoice.weddingPrograms
                        .filter((p) => p.enabled)
                        .map((prog) => (
                          <tr key={prog.programType}>
                            <td className="px-3 py-2 font-medium">
                              {prog.programType}
                            </td>
                            <td className="px-3 py-2 text-muted-foreground">
                              {prog.date ? formatDate(prog.date) : "\u2014"}
                            </td>
                            <td className="px-3 py-2 text-muted-foreground">
                              {prog.time || "\u2014"}
                            </td>
                            <td className="px-3 py-2 text-muted-foreground hidden sm:table-cell">
                              {prog.notes || "\u2014"}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Custom programs */}
            {invoice.customPrograms && invoice.customPrograms.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Custom Programs
                </h4>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Program
                        </th>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Date
                        </th>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Time
                        </th>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground hidden sm:table-cell">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {invoice.customPrograms.map((prog, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: order-stable
                        <tr key={i}>
                          <td className="px-3 py-2 font-medium">{prog.name}</td>
                          <td className="px-3 py-2 text-muted-foreground">
                            {prog.date ? formatDate(prog.date) : "\u2014"}
                          </td>
                          <td className="px-3 py-2 text-muted-foreground">
                            {prog.time || "\u2014"}
                          </td>
                          <td className="px-3 py-2 text-muted-foreground hidden sm:table-cell">
                            {prog.notes || "\u2014"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Services */}
            {invoice.services && invoice.services.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Services
                </h4>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Service
                        </th>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground hidden sm:table-cell">
                          Type
                        </th>
                        <th className="text-right px-3 py-2 font-semibold text-muted-foreground">
                          Qty/Hrs
                        </th>
                        <th className="text-right px-3 py-2 font-semibold text-muted-foreground">
                          Rate
                        </th>
                        <th className="text-right px-3 py-2 font-semibold text-muted-foreground">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {invoice.services.map((svc, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: order-stable
                        <tr key={i}>
                          <td className="px-3 py-2 font-medium">
                            {svc.serviceName}
                          </td>
                          <td className="px-3 py-2 text-muted-foreground capitalize hidden sm:table-cell">
                            {svc.pricingType}
                          </td>
                          <td className="px-3 py-2 text-right text-muted-foreground">
                            {svc.quantity}
                          </td>
                          <td className="px-3 py-2 text-right text-muted-foreground">
                            {formatCurrency(svc.rate)}
                          </td>
                          <td className="px-3 py-2 text-right font-semibold">
                            {formatCurrency(svc.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Package extra charges */}
            {(invoice.packageExtraCharges ?? []).length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Package Extra Charges
                </h4>
                <div className="border border-amber-200 rounded-lg overflow-hidden bg-amber-50/50">
                  <table className="w-full text-sm">
                    <thead className="bg-amber-100/50">
                      <tr>
                        <th className="text-left px-3 py-2 font-semibold text-amber-700">
                          Service
                        </th>
                        <th className="text-center px-3 py-2 font-semibold text-amber-700">
                          Included
                        </th>
                        <th className="text-center px-3 py-2 font-semibold text-amber-700">
                          Actual
                        </th>
                        <th className="text-right px-3 py-2 font-semibold text-amber-700">
                          Extra Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-amber-100">
                      {invoice.packageExtraCharges.map((c, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: order-stable
                        <tr key={i}>
                          <td className="px-3 py-2 font-medium">
                            {c.serviceName}
                          </td>
                          <td className="px-3 py-2 text-center text-muted-foreground">
                            {Number(c.expectedQuantity)}
                          </td>
                          <td className="px-3 py-2 text-center text-muted-foreground">
                            {Number(c.actualQuantity)}
                          </td>
                          <td className="px-3 py-2 text-right font-semibold text-amber-700">
                            +{formatCurrency(Number(c.extraTotal))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Payment summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Payment Summary
                </h4>
                <div className="space-y-2">
                  <PayRow
                    label="Deal Amount"
                    value={formatCurrency(invoice.dealAmount)}
                  />
                  {(invoice.discount ?? 0) > 0 && (
                    <PayRow
                      label="Discount"
                      value={`-${formatCurrency(invoice.discount ?? 0)}`}
                      className="text-green-600"
                    />
                  )}
                  {extraChargesTotal > 0 && (
                    <PayRow
                      label="Package Extra Charges"
                      value={`+${formatCurrency(extraChargesTotal)}`}
                      className="text-amber-600"
                    />
                  )}
                  <PayRow
                    label="Subtotal"
                    value={formatCurrency(subtotal + extraChargesTotal)}
                  />
                  {gstPct > 0 && (
                    <PayRow
                      label={`GST (${gstPct}%)`}
                      value={formatCurrency(gstAmount)}
                    />
                  )}
                  <div className="border-t border-border pt-2">
                    <PayRow
                      label="Grand Total"
                      value={formatCurrency(grandTotal)}
                      className="font-bold text-foreground text-base"
                    />
                  </div>
                  <PayRow
                    label="Amount Paid"
                    value={formatCurrency(totalPaid)}
                    className="text-green-600"
                  />
                  <div className="border-t border-border pt-2">
                    <PayRow
                      label="Balance Due"
                      value={formatCurrency(pendingBalance)}
                      className={
                        pendingBalance > 0
                          ? "font-bold text-destructive text-base"
                          : "font-bold text-green-600 text-base"
                      }
                    />
                  </div>
                </div>
              </div>

              {/* UPI / QR */}
              {studioProfile?.upiId && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    Pay via UPI
                  </h4>
                  <div className="bg-muted/30 rounded-lg p-4 text-center space-y-2">
                    <div className="w-20 h-20 bg-muted rounded-lg mx-auto flex items-center justify-center">
                      <span className="text-3xl">&#x1F4F1;</span>
                    </div>
                    <p className="font-mono text-sm font-bold text-foreground">
                      {studioProfile.upiId}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Scan or pay to this UPI ID
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Schedule — always shown */}
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <CalendarClock className="w-3.5 h-3.5" /> Payment Schedule
              </h4>
              {invoice.installments && invoice.installments.length > 0 ? (
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Installment
                        </th>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Due Date
                        </th>
                        <th className="text-right px-3 py-2 font-semibold text-muted-foreground">
                          Amount
                        </th>
                        <th className="text-center px-3 py-2 font-semibold text-muted-foreground">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {invoice.installments.map((inst, i) => {
                        const isOverdue =
                          inst.status === "overdue" ||
                          (!inst.paid &&
                            !!inst.dueDate &&
                            new Date(inst.dueDate) < new Date());
                        const statusLabel = inst.paid
                          ? "paid"
                          : isOverdue
                            ? "overdue"
                            : "pending";
                        return (
                          <tr
                            key={inst.title}
                            data-ocid={`invoice_detail.installment.${i + 1}`}
                          >
                            <td className="px-3 py-2 font-medium">
                              {inst.title}
                            </td>
                            <td className="px-3 py-2 text-muted-foreground">
                              {inst.dueDate
                                ? formatDate(inst.dueDate)
                                : "\u2014"}
                            </td>
                            <td className="px-3 py-2 text-right font-semibold">
                              {formatCurrency(inst.amount)}
                            </td>
                            <td className="px-3 py-2 text-center">
                              <Badge
                                variant="outline"
                                className={`text-[10px] capitalize ${getStatusColor(statusLabel)}`}
                              >
                                {statusLabel}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="border border-dashed border-border rounded-lg p-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    No installment schedule. Set deal amount and event dates to
                    auto-generate.
                  </p>
                </div>
              )}
            </div>

            {/* Payment history with edit/delete */}
            {invoice.paymentHistory && invoice.paymentHistory.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Payment History
                </h4>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40">
                      <tr>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Date
                        </th>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground">
                          Method
                        </th>
                        <th className="text-right px-3 py-2 font-semibold text-muted-foreground">
                          Amount
                        </th>
                        <th className="text-left px-3 py-2 font-semibold text-muted-foreground hidden sm:table-cell">
                          Notes
                        </th>
                        <th className="px-3 py-2 w-20 print:hidden" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {invoice.paymentHistory.map((pay, idx) => (
                        <tr
                          key={pay.id}
                          data-ocid={`invoice_detail.payment_row.${idx + 1}`}
                        >
                          <td className="px-3 py-2 text-muted-foreground">
                            {formatDate(pay.date)}
                          </td>
                          <td className="px-3 py-2">
                            <Badge
                              variant="secondary"
                              className="text-[10px] px-1.5 h-5 capitalize"
                            >
                              {pay.method}
                            </Badge>
                          </td>
                          <td className="px-3 py-2 text-right font-semibold text-green-600">
                            {formatCurrency(pay.amount)}
                          </td>
                          <td className="px-3 py-2 text-muted-foreground hidden sm:table-cell">
                            {pay.notes || "\u2014"}
                          </td>
                          <td className="px-3 py-2 print:hidden">
                            <div className="flex items-center gap-1 justify-end">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                data-ocid={`invoice_detail.edit_payment_button.${idx + 1}`}
                                onClick={() => setEditingPayment({ ...pay })}
                              >
                                <Pencil className="w-3 h-3" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive"
                                data-ocid={`invoice_detail.delete_payment_button.${idx + 1}`}
                                onClick={() => setDeletingPaymentId(pay.id)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Delivery Stage Progress */}
            {invoice.deliveryStage && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Delivery Progress
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {getDeliveryStageLabel(invoice.deliveryStage)}
                    </span>
                    <span className="text-muted-foreground">
                      {deliveryProgress}%
                    </span>
                  </div>
                  <Progress value={deliveryProgress} className="h-2" />
                </div>

                {invoice.deliveryHistory &&
                  invoice.deliveryHistory.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        Delivery Timeline
                      </p>
                      <div className="space-y-2">
                        {invoice.deliveryHistory.map((entry, i) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: timeline order
                          <div key={i} className="flex items-start gap-3">
                            <div className="mt-0.5 shrink-0">
                              {i < invoice.deliveryHistory.length - 1 ? (
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                              ) : (
                                <Clock className="w-4 h-4 text-primary" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-medium">
                                {getDeliveryStageLabel(entry.stage)}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {entry.completedAt
                                  ? formatDate(
                                      new Date(
                                        Number(entry.completedAt) / 1_000_000,
                                      )
                                        .toISOString()
                                        .split("T")[0],
                                    )
                                  : "\u2014"}
                                {entry.assignedEditor
                                  ? ` \u2022 ${entry.assignedEditor}`
                                  : ""}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            )}

            {/* Signature */}
            <div className="flex items-end justify-between pt-4 border-t border-border">
              <div className="text-xs text-muted-foreground space-y-1 max-w-sm">
                {invoice.terms && (
                  <>
                    <p className="font-semibold text-foreground text-[11px] uppercase tracking-wider mb-1">
                      Terms & Conditions
                    </p>
                    <p className="whitespace-pre-line">{invoice.terms}</p>
                  </>
                )}
              </div>
              <div className="text-center">
                {studioProfile?.signatureUrl ? (
                  <img
                    src={studioProfile.signatureUrl}
                    alt="Signature"
                    className="h-12 w-24 object-contain mb-1"
                  />
                ) : (
                  <div className="h-12 w-24 border-b-2 border-foreground mb-1" />
                )}
                <p className="text-xs text-muted-foreground">
                  Authorized Signature
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            data-ocid="invoice_detail.download_pdf_button"
            onClick={handleDownloadPdf}
          >
            <Download className="w-4 h-4" /> Download PDF
          </Button>
          <Button
            type="button"
            variant="outline"
            className="gap-2 text-green-700 border-green-300 hover:bg-green-50"
            data-ocid="invoice_detail.whatsapp_button"
            onClick={handleWhatsApp}
          >
            <MessageCircle className="w-4 h-4" /> Share on WhatsApp
          </Button>
        </div>
      </div>

      {/* Hidden printable invoice area — A4 format */}
      <div id="invoice-print-area">
        <div
          style={{
            fontFamily: "Arial, sans-serif",
            maxWidth: "800px",
            margin: "0 auto",
            padding: "24px",
          }}
        >
          <div
            style={{
              background: "#dc2626",
              color: "#fff",
              padding: "20px 24px",
              marginBottom: "24px",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div>
                <h1 style={{ margin: 0, fontSize: "20px" }}>
                  {studioProfile?.studioName ?? "Photography Studio"}
                </h1>
                <p
                  style={{ margin: "4px 0 0", opacity: 0.8, fontSize: "13px" }}
                >
                  {studioProfile?.address}
                </p>
                <p
                  style={{ margin: "2px 0 0", opacity: 0.8, fontSize: "13px" }}
                >
                  {studioProfile?.mobile}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ margin: 0, fontSize: "22px", fontWeight: 700 }}>
                  {invoice.invoiceNumber}
                </p>
                {studioProfile?.gstNumber && (
                  <p
                    style={{
                      margin: "4px 0 0",
                      opacity: 0.8,
                      fontSize: "12px",
                    }}
                  >
                    GST: {studioProfile.gstNumber}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px",
              marginBottom: "24px",
            }}
          >
            <div>
              <p
                style={{
                  fontSize: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#666",
                  marginBottom: "8px",
                }}
              >
                Client
              </p>
              <p style={{ fontSize: "16px", fontWeight: 600, margin: 0 }}>
                {invoice.clientName}
              </p>
              <p style={{ fontSize: "13px", color: "#666", margin: "2px 0" }}>
                {invoice.whatsapp}
              </p>
              {invoice.address && (
                <p style={{ fontSize: "13px", color: "#666", margin: "2px 0" }}>
                  {invoice.address}
                </p>
              )}
            </div>
            <div>
              <p
                style={{
                  fontSize: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#666",
                  marginBottom: "8px",
                }}
              >
                Event
              </p>
              <p style={{ fontSize: "14px", fontWeight: 600, margin: 0 }}>
                {invoice.eventType}
              </p>
              {invoice.packageName && (
                <p style={{ fontSize: "12px", color: "#666", margin: "2px 0" }}>
                  Package: {invoice.packageName}
                </p>
              )}
              {invoice.eventStartDate && (
                <p style={{ fontSize: "13px", color: "#666", margin: "2px 0" }}>
                  {formatDate(invoice.eventStartDate)}
                </p>
              )}
              {invoice.venueName && (
                <p style={{ fontSize: "13px", color: "#666", margin: "2px 0" }}>
                  Venue: {invoice.venueName}
                </p>
              )}
            </div>
          </div>

          {/* Services table */}
          {invoice.services && invoice.services.length > 0 && (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginBottom: "24px",
                fontSize: "13px",
              }}
            >
              <thead>
                <tr style={{ background: "#f5f5f5" }}>
                  {["Service", "Qty", "Rate", "Total"].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "8px 12px",
                        textAlign: "left",
                        fontSize: "11px",
                        textTransform: "uppercase",
                        color: "#666",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoice.services.map((svc, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: order-stable
                  <tr key={i} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "8px 12px" }}>{svc.serviceName}</td>
                    <td style={{ padding: "8px 12px" }}>{svc.quantity}</td>
                    <td style={{ padding: "8px 12px" }}>
                      {formatCurrency(svc.rate)}
                    </td>
                    <td
                      style={{
                        padding: "8px 12px",
                        fontWeight: 600,
                        textAlign: "right",
                      }}
                    >
                      {formatCurrency(svc.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Installment schedule */}
          {invoice.installments && invoice.installments.length > 0 && (
            <div style={{ marginBottom: "24px" }}>
              <p
                style={{
                  fontSize: "11px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#666",
                  marginBottom: "8px",
                }}
              >
                Payment Schedule
              </p>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "13px",
                }}
              >
                <thead>
                  <tr style={{ background: "#f5f5f5" }}>
                    {["Installment", "Due Date", "Amount", "Status"].map(
                      (h) => (
                        <th
                          key={h}
                          style={{
                            padding: "6px 12px",
                            textAlign: "left",
                            fontSize: "11px",
                            color: "#666",
                          }}
                        >
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {invoice.installments.map((inst, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: order-stable
                    <tr key={i} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: "6px 12px" }}>{inst.title}</td>
                      <td style={{ padding: "6px 12px", color: "#666" }}>
                        {inst.dueDate ? formatDate(inst.dueDate) : "\u2014"}
                      </td>
                      <td style={{ padding: "6px 12px", fontWeight: 600 }}>
                        {formatCurrency(inst.amount)}
                      </td>
                      <td
                        style={{
                          padding: "6px 12px",
                          color: inst.paid ? "green" : "#999",
                        }}
                      >
                        {inst.paid ? "Paid" : "Pending"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Totals */}
          <div
            style={{
              marginLeft: "auto",
              width: "260px",
              fontSize: "13px",
              marginBottom: "24px",
            }}
          >
            {[
              { label: "Deal Amount", val: formatCurrency(invoice.dealAmount) },
              ...(invoice.discount
                ? [
                    {
                      label: "Discount",
                      val: `-${formatCurrency(invoice.discount)}`,
                    },
                  ]
                : []),
              ...(extraChargesTotal > 0
                ? [
                    {
                      label: "Extra Charges",
                      val: `+${formatCurrency(extraChargesTotal)}`,
                      color: "#d97706",
                    },
                  ]
                : []),
              {
                label: "Subtotal",
                val: formatCurrency(subtotal + extraChargesTotal),
              },
              ...(gstPct > 0
                ? [
                    {
                      label: `GST (${gstPct}%)`,
                      val: formatCurrency(gstAmount),
                    },
                  ]
                : []),
              {
                label: "Grand Total",
                val: formatCurrency(grandTotal),
                bold: true,
              },
              { label: "Paid", val: formatCurrency(totalPaid), color: "green" },
              {
                label: "Balance Due",
                val: formatCurrency(pendingBalance),
                bold: true,
                color: pendingBalance > 0 ? "red" : "green",
              },
            ].map((row) => (
              <div
                key={row.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "4px 0",
                  borderBottom: "1px solid #eee",
                  fontWeight: "bold" in row && row.bold ? 700 : 400,
                  color: "color" in row && row.color ? row.color : "inherit",
                }}
              >
                <span style={{ color: "#666" }}>{row.label}</span>
                <span>{row.val}</span>
              </div>
            ))}
          </div>

          {/* UPI */}
          {studioProfile?.upiId && (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fca5a5",
                borderRadius: "8px",
                padding: "16px",
                textAlign: "center",
                marginBottom: "24px",
              }}
            >
              <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>
                Pay via UPI
              </p>
              <p
                style={{
                  margin: "4px 0 0",
                  fontFamily: "monospace",
                  fontWeight: 700,
                  fontSize: "16px",
                }}
              >
                {studioProfile.upiId}
              </p>
            </div>
          )}

          {/* Terms */}
          {invoice.terms && (
            <div
              style={{
                borderTop: "1px solid #eee",
                paddingTop: "16px",
                fontSize: "11px",
                color: "#666",
              }}
            >
              <p
                style={{
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  marginBottom: "6px",
                }}
              >
                Terms & Conditions
              </p>
              <p style={{ whiteSpace: "pre-line" }}>{invoice.terms}</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Payment Modal */}
      <AddPaymentModal
        open={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        invoiceId={invoiceId}
        actor={actor}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["invoice", invoiceId] });
          queryClient.invalidateQueries({ queryKey: ["invoices"] });
          setShowPaymentModal(false);
          toast.success("Payment recorded!");
        }}
      />

      {/* Edit Payment Modal */}
      {editingPayment && (
        <EditPaymentModal
          payment={editingPayment}
          onClose={() => setEditingPayment(null)}
          onSave={(updated) => editPaymentMutation.mutate(updated)}
          isSaving={editPaymentMutation.isPending}
        />
      )}

      {/* Delete Payment confirmation */}
      <AlertDialog
        open={!!deletingPaymentId}
        onOpenChange={(o) => !o && setDeletingPaymentId(null)}
      >
        <AlertDialogContent data-ocid="invoice_detail.delete_payment_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Payment?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove this payment entry and update the balance.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="invoice_detail.delete_payment_cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="invoice_detail.delete_payment_confirm_button"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() =>
                deletingPaymentId &&
                deletePaymentMutation.mutate(deletingPaymentId)
              }
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete confirmation */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent data-ocid="invoice_detail.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Invoice?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All payment history will also be
              deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="invoice_detail.delete_cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="invoice_detail.delete_confirm_button"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteMutation.mutate()}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}

function PayRow({
  label,
  value,
  className = "",
}: { label: string; value: string; className?: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={className || "text-foreground"}>{value}</span>
    </div>
  );
}

interface AddPaymentModalProps {
  open: boolean;
  onClose: () => void;
  invoiceId: string;
  actor: ReturnType<typeof useBackend>["actor"];
  onSuccess: () => void;
}

function AddPaymentModal({
  open,
  onClose,
  invoiceId,
  actor,
  onSuccess,
}: AddPaymentModalProps) {
  const today = new Date().toISOString().split("T")[0];
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [method, setMethod] = useState("cash");
  const [notes, setNotes] = useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      const amtNum = Number(amount);
      if (!amtNum || amtNum <= 0) throw new Error("Enter a valid amount");
      const payment: PaymentRecord = {
        id: `pay-${Date.now()}`,
        amount: amtNum,
        date,
        method,
        notes,
      };
      const req: AddPaymentRequest = { invoiceId, payment };
      return backendApi.invoices.addPayment(actor, req);
    },
    onSuccess: () => {
      setAmount("");
      setDate(today);
      setMethod("cash");
      setNotes("");
      onSuccess();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        data-ocid="invoice_detail.payment_dialog"
        className="sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="payAmount">Amount (\u20b9) *</Label>
            <Input
              id="payAmount"
              type="number"
              min="1"
              data-ocid="invoice_detail.payment_amount_input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 10000"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="payDate">Date</Label>
              <Input
                id="payDate"
                type="date"
                data-ocid="invoice_detail.payment_date_input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Method</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger data-ocid="invoice_detail.payment_method_select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="payNotes">Notes</Label>
            <Textarea
              id="payNotes"
              data-ocid="invoice_detail.payment_notes_textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Transaction ID, reference, etc."
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            data-ocid="invoice_detail.payment_cancel_button"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
            data-ocid="invoice_detail.payment_submit_button"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? "Saving\u2026" : "Record Payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface EditPaymentModalProps {
  payment: PaymentRecord;
  onClose: () => void;
  onSave: (updated: PaymentRecord) => void;
  isSaving: boolean;
}

function EditPaymentModal({
  payment,
  onClose,
  onSave,
  isSaving,
}: EditPaymentModalProps) {
  const [amount, setAmount] = useState(String(payment.amount));
  const [date, setDate] = useState(payment.date);
  const [method, setMethod] = useState(payment.method);
  const [notes, setNotes] = useState(payment.notes);

  function handleSave() {
    const amtNum = Number(amount);
    if (!amtNum || amtNum <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    onSave({ ...payment, amount: amtNum, date, method, notes });
  }

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        data-ocid="invoice_detail.edit_payment_dialog"
        className="sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle>Edit Payment</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Amount (\u20b9) *</Label>
            <Input
              type="number"
              min="1"
              data-ocid="invoice_detail.edit_payment_amount_input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input
                type="date"
                data-ocid="invoice_detail.edit_payment_date_input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Method</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger data-ocid="invoice_detail.edit_payment_method_select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Input
              data-ocid="invoice_detail.edit_payment_notes_input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Reference / transaction ID"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            data-ocid="invoice_detail.edit_payment_cancel_button"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
            data-ocid="invoice_detail.edit_payment_save_button"
            disabled={isSaving}
            onClick={handleSave}
          >
            {isSaving ? "Saving\u2026" : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
