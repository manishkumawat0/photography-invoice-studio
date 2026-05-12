import AppLayout from "@/components/layout/AppLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { cn } from "@/lib/utils";
import type { UpdateClientRequest } from "@/types";
import type { Client, Invoice } from "@/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  CreditCard,
  Edit2,
  ExternalLink,
  FileText,
  Home,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  StickyNote,
  Trash2,
  Truck,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// ---------- Stat Card ----------

function StatCard({
  label,
  value,
  icon: Icon,
  highlight,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  highlight?: boolean;
}) {
  return (
    <Card
      className={`border ${highlight ? "border-primary/30 bg-primary/5" : "border-border"}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium">
            {label}
          </span>
          <Icon
            className={`w-4 h-4 ${highlight ? "text-primary" : "text-muted-foreground"}`}
          />
        </div>
        <p
          className={`font-display text-xl font-bold ${highlight ? "text-primary" : "text-foreground"}`}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

// ---------- Invoice Row ----------

function InvoiceRow({ invoice, index }: { invoice: Invoice; index: number }) {
  const navigate = useNavigate();
  const balance = computeInvoiceBalance(invoice);
  const status = getPaymentStatus(invoice);

  return (
    <button
      type="button"
      className="w-full flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all text-left group"
      onClick={() => navigate({ to: `/invoices/${invoice.id}` })}
      data-ocid={`client.invoice.${index}`}
    >
      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
        <FileText className="w-4 h-4 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-foreground">
            {invoice.invoiceNumber}
          </span>
          <span className="text-xs text-muted-foreground truncate">
            {invoice.eventType}
          </span>
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">
          {formatDate(invoice.eventStartDate)}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold text-foreground">
            {formatCurrency(invoice.dealAmount)}
          </p>
          {balance > 0 && (
            <p className="text-xs text-destructive font-medium">
              {formatCurrency(balance)} due
            </p>
          )}
        </div>
        <Badge className={cn("text-xs border", getStatusColor(status))}>
          {status}
        </Badge>
        <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
    </button>
  );
}

// ---------- Payment Row ----------

interface PaymentRowData {
  id: string;
  date: string;
  amount: number;
  method: string;
  invoiceNumber: string;
  notes: string;
}

function PaymentRow({
  payment,
  index,
}: { payment: PaymentRowData; index: number }) {
  return (
    <div
      className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card"
      data-ocid={`client.payment.${index}`}
    >
      <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
        <CreditCard className="w-4 h-4 text-green-600" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-foreground">
            {formatCurrency(payment.amount)}
          </span>
          <Badge variant="secondary" className="text-xs">
            {payment.method || "Cash"}
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">
          {formatDate(payment.date)}
          {payment.invoiceNumber ? ` · ${payment.invoiceNumber}` : ""}
        </div>
      </div>
      {payment.notes && (
        <p className="text-xs text-muted-foreground truncate max-w-[120px] hidden sm:block">
          {payment.notes}
        </p>
      )}
    </div>
  );
}

// ---------- Delivery Card ----------

function DeliveryCard({ invoice, index }: { invoice: Invoice; index: number }) {
  const stage = invoice.deliveryStage || "RAW_BACKUP";
  const progress = getDeliveryStageProgress(stage);
  const label = getDeliveryStageLabel(stage);

  return (
    <Card
      className="border border-border"
      data-ocid={`client.delivery.${index}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="font-semibold text-sm text-foreground">
              {invoice.invoiceNumber}
            </p>
            <p className="text-xs text-muted-foreground">{invoice.eventType}</p>
          </div>
          <Badge
            className={cn(
              "text-xs border",
              progress === 100
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-blue-100 text-blue-700 border-blue-200",
            )}
          >
            {label}
          </Badge>
        </div>
        <Progress value={progress} className="h-2" />
        <p className="text-xs text-muted-foreground mt-2">
          {progress}% complete
        </p>
      </CardContent>
    </Card>
  );
}

// ---------- Client Form Values ----------

interface ClientFormValues {
  name: string;
  mobile: string;
  whatsapp: string;
  venueName: string;
  venueAddress: string;
  email: string;
  city: string;
  address: string;
  notes: string;
  photoUrl: string;
}

const defaultClientForm: ClientFormValues = {
  name: "",
  mobile: "",
  whatsapp: "",
  venueName: "",
  venueAddress: "",
  email: "",
  city: "",
  address: "",
  notes: "",
  photoUrl: "",
};

// ---------- Edit Client Modal ----------

function EditClientModal({
  open,
  onClose,
  client,
}: {
  open: boolean;
  onClose: () => void;
  client: Client;
}) {
  const { actor } = useBackend();
  const qc = useQueryClient();
  const [form, setForm] = useState<ClientFormValues>(defaultClientForm);
  const [saving, setSaving] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setForm({
        name: client.name,
        mobile: client.mobile,
        whatsapp: client.whatsapp,
        venueName: client.venueName,
        venueAddress: client.venueAddress,
        email: client.email,
        city: client.city,
        address: client.address,
        notes: client.notes,
        photoUrl: client.photoUrl,
      });
    }
  }, [open, client]);

  const set = (field: keyof ClientFormValues, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handlePhotoFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => set("photoUrl", (e.target?.result as string) ?? "");
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) {
      toast.error("Not connected");
      return;
    }
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!form.mobile.trim()) {
      toast.error("Mobile is required");
      return;
    }
    setSaving(true);
    try {
      const req: UpdateClientRequest = {
        id: client.id,
        name: form.name,
        mobile: form.mobile,
        whatsapp: form.whatsapp,
        venueName: form.venueName,
        venueAddress: form.venueAddress,
        email: form.email,
        city: form.city,
        address: form.address,
        notes: form.notes,
        photoUrl: form.photoUrl,
      };
      await backendApi.clients.update(actor, req);
      qc.invalidateQueries({ queryKey: ["client", client.id] });
      qc.invalidateQueries({ queryKey: ["clients"] });
      toast.success("Client updated");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <DialogContent
        className="max-w-lg max-h-[90vh] overflow-y-auto"
        data-ocid="client_profile.edit_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            Edit Client
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          {/* Photo */}
          <div className="flex flex-col items-center gap-3">
            <Avatar
              className="w-20 h-20 cursor-pointer ring-2 ring-border hover:ring-primary transition-all"
              onClick={() => photoInputRef.current?.click()}
            >
              <AvatarImage src={form.photoUrl} />
              <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                {getInitials(form.name) || <User className="w-8 h-8" />}
              </AvatarFallback>
            </Avatar>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => photoInputRef.current?.click()}
              data-ocid="client_profile.photo.upload_button"
            >
              Upload Photo
            </Button>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handlePhotoFile(f);
              }}
            />
          </div>
          {/* Name + Mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="ep-name">
                Name <span className="text-primary">*</span>
              </Label>
              <Input
                id="ep-name"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                data-ocid="client_profile.name.input"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ep-mobile">
                Mobile <span className="text-primary">*</span>
              </Label>
              <Input
                id="ep-mobile"
                placeholder="+91 9876543210"
                value={form.mobile}
                onChange={(e) => set("mobile", e.target.value)}
                data-ocid="client_profile.mobile.input"
                required
              />
            </div>
          </div>
          {/* WhatsApp */}
          <div className="space-y-1.5">
            <Label htmlFor="ep-wa">WhatsApp</Label>
            <Input
              id="ep-wa"
              placeholder="WhatsApp number"
              value={form.whatsapp}
              onChange={(e) => set("whatsapp", e.target.value)}
              data-ocid="client_profile.whatsapp.input"
            />
          </div>
          {/* Email + City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="ep-email">Email</Label>
              <Input
                id="ep-email"
                type="email"
                placeholder="email@example.com"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                data-ocid="client_profile.email.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ep-city">City</Label>
              <Input
                id="ep-city"
                placeholder="City"
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                data-ocid="client_profile.city.input"
              />
            </div>
          </div>
          {/* Address */}
          <div className="space-y-1.5">
            <Label htmlFor="ep-address">Client Address</Label>
            <Textarea
              id="ep-address"
              placeholder="Full address"
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              rows={2}
              data-ocid="client_profile.address.textarea"
            />
          </div>
          {/* Venue Name + Venue Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="ep-venue">Event Venue Name</Label>
              <Input
                id="ep-venue"
                placeholder="Wedding hall / venue name"
                value={form.venueName}
                onChange={(e) => set("venueName", e.target.value)}
                data-ocid="client_profile.venue_name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ep-venue-addr">Venue Address</Label>
              <Input
                id="ep-venue-addr"
                placeholder="Venue address"
                value={form.venueAddress}
                onChange={(e) => set("venueAddress", e.target.value)}
                data-ocid="client_profile.venue_address.input"
              />
            </div>
          </div>
          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="ep-notes">Notes</Label>
            <Textarea
              id="ep-notes"
              placeholder="Internal notes"
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={2}
              data-ocid="client_profile.notes.textarea"
            />
          </div>
          <div className="flex justify-end gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="client_profile.edit.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={saving}
              data-ocid="client_profile.edit.submit_button"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function ClientProfilePage() {
  const { clientId } = useParams({ strict: false }) as { clientId: string };
  const navigate = useNavigate();
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Fetch client
  const { data: client, isLoading: clientLoading } = useQuery<Client | null>({
    queryKey: ["client", clientId],
    queryFn: async () => {
      if (!actor) return null;
      return backendApi.clients.get(actor, clientId);
    },
    enabled: !!actor && !isFetching && !!clientId,
    refetchOnMount: true,
    staleTime: 0,
  });

  // Fetch ALL invoices so we can match by clientId OR by clientName/mobile
  // (handles invoices auto-linked before a full client profile was created)
  const { data: allInvoices = [], isLoading: invoicesLoading } = useQuery<
    Invoice[]
  >({
    queryKey: ["invoices"],
    queryFn: async () => {
      if (!actor) return [];
      return backendApi.invoices.getAll(actor);
    },
    enabled: !!actor && !isFetching,
    refetchOnMount: true,
    staleTime: 0,
  });

  const loading = clientLoading || invoicesLoading;

  // Filter invoices belonging to this client:
  // Primary match: clientId === client.id
  // Fallback match: clientName (case-insensitive) for invoices created
  // before the client profile was formally linked
  const invoices = allInvoices.filter((inv) => {
    if (!client) return false;
    if (inv.clientId === client.id) return true;
    // Fallback: name match (trimmed, case-insensitive)
    const nameMatch =
      inv.clientName.trim().toLowerCase() === client.name.trim().toLowerCase();
    if (!nameMatch) return false;
    // If client has WhatsApp/mobile, also verify to avoid false positives
    if (client.mobile) {
      const cleanInv = (inv.whatsapp ?? "").replace(/\D/g, "");
      const cleanClient = client.mobile.replace(/\D/g, "");
      // Only block match if both have numbers and they differ
      if (cleanInv && cleanClient && cleanInv !== cleanClient) return false;
    }
    return true;
  });

  // Computed stats
  const totalPaid = invoices.reduce((sum, inv) => {
    return sum + inv.paymentHistory.reduce((s, p) => s + p.amount, 0);
  }, 0);
  const totalBalance = invoices.reduce(
    (sum, inv) => sum + computeInvoiceBalance(inv),
    0,
  );
  const totalDeal = invoices.reduce((sum, inv) => sum + inv.dealAmount, 0);

  // Flat payments list
  const allPayments: PaymentRowData[] = invoices
    .flatMap((inv) =>
      inv.paymentHistory.map((p) => ({
        id: p.id,
        date: p.date,
        amount: p.amount,
        method: p.method,
        invoiceNumber: inv.invoiceNumber,
        notes: p.notes,
      })),
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const waLink = client
    ? generateWhatsAppLink(
        client.whatsapp || client.mobile,
        `Hi ${client.name}, `,
      )
    : "#";

  const handleDelete = async () => {
    if (!actor || !client) return;
    setDeleting(true);
    try {
      await backendApi.clients.delete(actor, client.id);
      qc.invalidateQueries({ queryKey: ["clients"] });
      toast.success("Client deleted");
      navigate({ to: "/clients" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="space-y-6" data-ocid="client_profile.loading_state">
          <div className="flex items-center gap-4">
            <Skeleton className="w-20 h-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!client) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <User className="w-16 h-16 text-muted-foreground" />
          <p className="text-lg font-semibold text-foreground">
            Client not found
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate({ to: "/clients" })}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Clients
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => navigate({ to: "/clients" })}
              data-ocid="client_profile.back_button"
              aria-label="Back to clients"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Avatar className="w-20 h-20 ring-2 ring-primary/20">
              <AvatarImage src={client.photoUrl} />
              <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                {getInitials(client.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">
                {client.name}
              </h2>
              <div className="flex items-center gap-3 mt-1">
                {client.city && (
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5" />
                    {client.city}
                  </span>
                )}
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Phone className="w-3.5 h-3.5" />
                  {client.mobile}
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 ml-auto sm:ml-0 flex-wrap">
            <Button
              type="button"
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
              onClick={() =>
                navigate({
                  to: "/invoices/new",
                  search: { clientId: client.id } as Record<string, string>,
                })
              }
              data-ocid="client_profile.new_invoice_button"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">New Invoice</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => setEditOpen(true)}
              data-ocid="client_profile.edit_button"
            >
              <Edit2 className="w-4 h-4" />
              <span className="hidden sm:inline">Edit</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2 text-destructive hover:bg-destructive/10 hover:border-destructive"
              onClick={() => setDeleteOpen(true)}
              data-ocid="client_profile.delete_button"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Delete</span>
            </Button>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              data-ocid="client_profile.whatsapp_link"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">WhatsApp</span>
              </Button>
            </a>
          </div>
        </div>

        {/* Edit Modal */}
        {client && (
          <EditClientModal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            client={client}
          />
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteOpen}
          onOpenChange={(o) => !deleting && setDeleteOpen(o)}
        >
          <DialogContent
            className="max-w-sm"
            data-ocid="client_profile.delete_dialog"
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-display">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                Delete Client
              </DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete <strong>{client?.name}</strong>?
              This action cannot be undone. All client data will be permanently
              removed.
            </p>
            <div className="flex justify-end gap-3 mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteOpen(false)}
                disabled={deleting}
                data-ocid="client_profile.delete.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={deleting}
                data-ocid="client_profile.delete.confirm_button"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Delete Client
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Total Invoices"
            value={String(invoices.length)}
            icon={FileText}
          />
          <StatCard
            label="Total Deal Value"
            value={formatCurrency(totalDeal)}
            icon={Building2}
          />
          <StatCard
            label="Total Paid"
            value={formatCurrency(totalPaid)}
            icon={CreditCard}
          />
          <StatCard
            label="Balance Due"
            value={formatCurrency(totalBalance)}
            icon={Truck}
            highlight={totalBalance > 0}
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview">
          <TabsList className="grid grid-cols-4 w-full sm:w-auto">
            <TabsTrigger
              value="overview"
              data-ocid="client_profile.overview.tab"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="invoices"
              data-ocid="client_profile.invoices.tab"
            >
              Invoices
            </TabsTrigger>
            <TabsTrigger
              value="payments"
              data-ocid="client_profile.payments.tab"
            >
              Payments
            </TabsTrigger>
            <TabsTrigger
              value="delivery"
              data-ocid="client_profile.delivery.tab"
            >
              Delivery
            </TabsTrigger>
          </TabsList>

          {/* Overview */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Contact info */}
              <Card className="border border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="font-display text-base">
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { icon: Phone, label: "Mobile", value: client.mobile },
                    {
                      icon: MessageCircle,
                      label: "WhatsApp",
                      value: client.whatsapp,
                    },
                    { icon: Mail, label: "Email", value: client.email },
                    { icon: MapPin, label: "City", value: client.city },
                    {
                      icon: Building2,
                      label: "Address",
                      value: client.address,
                    },
                    {
                      icon: Home,
                      label: "Venue Name",
                      value: client.venueName,
                    },
                    {
                      icon: MapPin,
                      label: "Venue Address",
                      value: client.venueAddress,
                    },
                  ]
                    .filter((item) => item.value)
                    .map(({ icon: Icon, label, value }) => (
                      <div key={label} className="flex items-start gap-3">
                        <Icon className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs text-muted-foreground">
                            {label}
                          </p>
                          <p className="text-sm text-foreground font-medium">
                            {value}
                          </p>
                        </div>
                      </div>
                    ))}
                  {!client.mobile && !client.email && (
                    <p className="text-sm text-muted-foreground">
                      No contact info
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Notes */}
              <Card className="border border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="font-display text-base flex items-center gap-2">
                    <StickyNote className="w-4 h-4" />
                    Notes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {client.notes ? (
                    <p className="text-sm text-foreground whitespace-pre-wrap">
                      {client.notes}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      No notes added
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recent events */}
            {invoices.length > 0 && (
              <Card className="border border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="font-display text-base flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Recent Events
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {invoices.slice(0, 3).map((inv, i) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between py-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {inv.eventType}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(inv.eventStartDate)}
                        </p>
                      </div>
                      <Badge
                        className={cn(
                          "text-xs border",
                          getStatusColor(getPaymentStatus(inv)),
                        )}
                      >
                        {getPaymentStatus(inv)}
                      </Badge>
                      {i < invoices.slice(0, 3).length - 1 && (
                        <Separator className="absolute" />
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Invoices */}
          <TabsContent value="invoices" className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-foreground">
                {invoices.length} Invoice{invoices.length !== 1 ? "s" : ""}
              </h3>
              <Button
                type="button"
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() =>
                  navigate({
                    to: "/invoices/new",
                    search: { clientId: client.id } as Record<string, string>,
                  })
                }
                data-ocid="client_profile.create_invoice_button"
              >
                Create Invoice for Client
              </Button>
            </div>
            {invoices.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3"
                data-ocid="client_profile.invoices.empty_state"
              >
                <FileText className="w-10 h-10 opacity-40" />
                <p className="font-medium">No invoices yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {invoices.map((inv, i) => (
                  <InvoiceRow key={inv.id} invoice={inv} index={i + 1} />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Payments */}
          <TabsContent value="payments" className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-foreground">
                {allPayments.length} Payment
                {allPayments.length !== 1 ? "s" : ""}
              </h3>
              <Badge className="bg-green-100 text-green-700 border-green-200 font-semibold">
                Total: {formatCurrency(totalPaid)}
              </Badge>
            </div>
            {allPayments.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3"
                data-ocid="client_profile.payments.empty_state"
              >
                <CreditCard className="w-10 h-10 opacity-40" />
                <p className="font-medium">No payments recorded</p>
              </div>
            ) : (
              <div className="space-y-2">
                {allPayments.map((p, i) => (
                  <PaymentRow key={p.id} payment={p} index={i + 1} />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Delivery */}
          <TabsContent value="delivery" className="mt-6">
            <h3 className="font-display font-semibold text-foreground mb-4">
              Delivery Status
            </h3>
            {invoices.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3"
                data-ocid="client_profile.delivery.empty_state"
              >
                <Truck className="w-10 h-10 opacity-40" />
                <p className="font-medium">No deliveries tracked</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {invoices.map((inv, i) => (
                  <DeliveryCard key={inv.id} invoice={inv} index={i + 1} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
