import AppLayout from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { backendApi, useBackend } from "@/lib/backend";
import {
  formatCurrency,
  formatInvoiceNumber,
  getMinimumAdvance,
} from "@/lib/utils";
import { useStudioStore } from "@/stores/useStudioStore";
import type {
  Client,
  CreateInvoiceRequest,
  CreateTeamMemberRequest,
  CustomProgram,
  InvoiceService,
  Package,
  PackageExtraCharge,
  Service,
  TeamMember,
  WeddingProgram,
} from "@/types";
import { EventType } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  BookmarkPlus,
  ChevronLeft,
  Package2,
  Plus,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

const EVENT_TYPES = Object.values(EventType);

const WEDDING_PROGRAMS = [
  "Engagement",
  "Mata Ji Pujan",
  "Ganesh Pujan",
  "Haldi",
  "Mamera",
  "Mehndi",
  "Sangeet",
  "Fere",
  "Reception",
  "Barat",
];

const DEFAULT_TERMS = `1. 50% advance required to confirm booking.
2. Balance due on day of event.
3. Cancellation within 7 days forfeits advance.
4. Final edited photos/videos delivered within 30-45 days.
5. Raw footage not shared.`;

interface WeddingProgramState extends WeddingProgram {
  programType: string;
}

function initWeddingPrograms(): WeddingProgramState[] {
  return WEDDING_PROGRAMS.map((name) => ({
    programType: name,
    enabled: false,
    isChecked: false,
    date: "",
    time: "",
    notes: "",
    startPoint: "",
    destination: "",
  }));
}

interface ServiceRow {
  serviceId: string;
  serviceName: string;
  pricingType: string;
  rate: number;
  quantity: number;
  total: number;
  notes: string;
  enabled: boolean;
}

function buildServiceRow(s: Service): ServiceRow {
  return {
    serviceId: s.id,
    serviceName: s.name,
    pricingType: s.pricingType,
    rate: s.basePrice,
    quantity: 1,
    total: s.basePrice,
    notes: "",
    enabled: false,
  };
}

interface InstallmentEntry {
  date: string;
  amount: number;
  label: string;
  isPaid: boolean;
}

/** Auto-generate payment schedule from dates + grandTotal */
function computeInstallmentSchedule(
  grandTotal: number,
  advancePaid: number,
  eventStartDate: string,
  eventEndDate: string,
): InstallmentEntry[] {
  if (!eventStartDate || grandTotal <= 0) return [];
  const advance = Math.max(grandTotal * 0.5, 20000);
  const remaining = grandTotal - advance;
  const half = Math.ceil(remaining / 2);
  const startMs = new Date(eventStartDate).getTime();
  const endDate = eventEndDate
    ? new Date(eventEndDate)
    : new Date(eventStartDate);
  // Second installment: midpoint between start and end (or day before event if same day)
  const midMs = Math.round((startMs + endDate.getTime()) / 2);
  const secondDue = new Date(midMs > startMs ? midMs : startMs)
    .toISOString()
    .split("T")[0];
  // Third installment: 1 month after event end
  const thirdDate = new Date(endDate);
  thirdDate.setMonth(thirdDate.getMonth() + 1);
  const thirdDue = thirdDate.toISOString().split("T")[0];
  return [
    {
      label: "Advance Payment (1st Installment)",
      date: new Date().toISOString().split("T")[0],
      amount: advance,
      isPaid: advancePaid >= advance,
    },
    {
      label: "2nd Installment",
      date: secondDue,
      amount: half,
      isPaid: false,
    },
    {
      label: "3rd Installment (Final)",
      date: thirdDue,
      amount: remaining - half,
      isPaid: false,
    },
  ];
}

export default function CreateInvoicePage() {
  const navigate = useNavigate();
  const { actor, isFetching } = useBackend();
  const queryClient = useQueryClient();
  const studioProfile = useStudioStore((s) => s.studioProfile);

  // Data fetches
  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["clients"],
    queryFn: async () => (actor ? backendApi.clients.getAll(actor) : []),
    enabled: !!actor && !isFetching,
  });
  const { data: allServices = [] } = useQuery<Service[]>({
    queryKey: ["services"],
    queryFn: async () => (actor ? backendApi.services.getAll(actor) : []),
    enabled: !!actor && !isFetching,
  });
  const { data: teamMembers = [], refetch: refetchTeam } = useQuery<
    TeamMember[]
  >({
    queryKey: ["team"],
    queryFn: async () => (actor ? backendApi.team.getAll(actor) : []),
    enabled: !!actor && !isFetching,
  });
  const { data: nextInvoiceNumber = "" } = useQuery<string>({
    queryKey: ["nextInvoiceNumber"],
    queryFn: async () =>
      actor ? backendApi.invoices.getNextNumber(actor) : "",
    enabled: !!actor && !isFetching,
  });
  const { data: packages = [] } = useQuery<Package[]>({
    queryKey: ["packages"],
    queryFn: async () => (actor ? backendApi.packages.getAll(actor) : []),
    enabled: !!actor && !isFetching,
  });

  // Form state
  const [clientSearch, setClientSearch] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientPhoto, setClientPhoto] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [eventStartDate, setEventStartDate] = useState("");
  const [eventEndDate, setEventEndDate] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [venueName, setVenueName] = useState("");
  const [venueAddress, setVenueAddress] = useState("");

  const [eventType, setEventType] = useState<string>("");
  const [customEventName, setCustomEventName] = useState("");
  const [customEventDate, setCustomEventDate] = useState("");
  const [customEventTime, setCustomEventTime] = useState("");
  const [customEventNotes, setCustomEventNotes] = useState("");

  const [weddingPrograms, setWeddingPrograms] =
    useState<WeddingProgramState[]>(initWeddingPrograms);
  const [customPrograms, setCustomPrograms] = useState<
    Array<CustomProgram & { _k: number; _savePrompt?: boolean }>
  >([]);

  const [serviceRows, setServiceRows] = useState<ServiceRow[]>([]);
  const [customServices, setCustomServices] = useState<
    Array<InvoiceService & { _k: number }>
  >([]);

  const [selectedTeam, setSelectedTeam] = useState<string[]>([]);

  const [dealAmount, setDealAmount] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [advanceReceived, setAdvanceReceived] = useState(0);
  const [paymentNotes, setPaymentNotes] = useState("");
  const [terms, setTerms] = useState(DEFAULT_TERMS);

  // Package state
  const [selectedPackageId, setSelectedPackageId] = useState("");
  const [packageExtraCharges, setPackageExtraCharges] = useState<
    PackageExtraCharge[]
  >([]);

  // GST toggle (from studio profile)
  const gstPct =
    (studioProfile?.gstPercentage ?? 0) > 0
      ? (studioProfile?.gstPercentage ?? 0)
      : 18;
  const [gstEnabled, setGstEnabled] = useState(false);

  // Quick create team member modal
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberMobile, setNewMemberMobile] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("Photographer");

  // Installments — auto-computed, no button needed
  const [installments, setInstallments] = useState<InstallmentEntry[]>([]);

  // Sync invoice number
  useEffect(() => {
    if (nextInvoiceNumber)
      setInvoiceNumber(formatInvoiceNumber(nextInvoiceNumber));
  }, [nextInvoiceNumber]);

  // Sync service rows when services load
  useEffect(() => {
    if (allServices.length > 0) {
      setServiceRows(
        allServices.filter((s) => s.isActive).map(buildServiceRow),
      );
    }
  }, [allServices]);

  // Auto-fill from selected client
  function handleClientSelect(id: string) {
    setSelectedClientId(id);
    const client = clients.find((c) => c.id === id);
    if (client) {
      setClientName(client.name);
      setWhatsapp(client.whatsapp || client.mobile);
      setCity(client.city);
      setAddress(client.address);
      setClientPhoto(client.photoUrl);
      setVenueName(client.venueName ?? "");
      setVenueAddress(client.venueAddress ?? "");
    }
  }

  // Package selection handler — pre-populate deal amount with base price
  function handlePackageSelect(pkgId: string) {
    setSelectedPackageId(pkgId);
    setPackageExtraCharges([]);
    if (!pkgId) return;
    const pkg = packages.find((p) => p.id === pkgId);
    if (pkg && pkg.basePrice > 0) {
      setDealAmount(pkg.basePrice);
    }
  }

  // Debounced extra-charges computation
  const extraChargesTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const computeExtraCharges = useCallback(() => {
    if (!actor || !selectedPackageId) return;
    const quantities: Array<[string, bigint]> = serviceRows
      .filter((r) => r.enabled)
      .map((r) => [r.serviceName, BigInt(r.quantity)]);
    if (quantities.length === 0) {
      setPackageExtraCharges([]);
      return;
    }
    backendApi.packages
      .computeExtraCharges(actor, selectedPackageId, quantities)
      .then((charges) => setPackageExtraCharges(charges))
      .catch(() => {
        /* silent */
      });
  }, [actor, selectedPackageId, serviceRows]);

  useEffect(() => {
    if (!selectedPackageId) return;
    if (extraChargesTimerRef.current)
      clearTimeout(extraChargesTimerRef.current);
    extraChargesTimerRef.current = setTimeout(computeExtraCharges, 600);
    return () => {
      if (extraChargesTimerRef.current)
        clearTimeout(extraChargesTimerRef.current);
    };
  }, [computeExtraCharges, selectedPackageId]);

  // Service calculations
  const enabledServices: InvoiceService[] = useMemo(() => {
    const fromCatalog = serviceRows
      .filter((r) => r.enabled)
      .map(
        (r): InvoiceService => ({
          serviceId: r.serviceId,
          serviceName: r.serviceName,
          pricingType: r.pricingType,
          rate: r.rate,
          quantity: r.quantity,
          total: r.quantity * r.rate,
          notes: r.notes,
          category: "",
        }),
      );
    return [...fromCatalog, ...customServices];
  }, [serviceRows, customServices]);

  const servicesTotal = enabledServices.reduce((s, r) => s + r.total, 0);
  const extraChargesTotal = packageExtraCharges.reduce(
    (s, c) => s + Number(c.extraTotal),
    0,
  );
  const subtotal = dealAmount - discount + extraChargesTotal;
  const gstAmount = gstEnabled ? subtotal * (gstPct / 100) : 0;
  const grandTotal = subtotal + gstAmount;
  const balance = grandTotal - advanceReceived;
  const minAdvance = getMinimumAdvance(grandTotal);

  // Auto-generate installment schedule when required fields are set
  useEffect(() => {
    if (dealAmount > 0 && eventStartDate) {
      const schedule = computeInstallmentSchedule(
        grandTotal,
        advanceReceived,
        eventStartDate,
        eventEndDate,
      );
      setInstallments(schedule);
    } else {
      setInstallments([]);
    }
  }, [grandTotal, advanceReceived, eventStartDate, eventEndDate, dealAmount]);

  function updateWeddingProgram(
    index: number,
    field: keyof WeddingProgramState,
    value: string | boolean,
  ) {
    setWeddingPrograms((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }

  function addCustomProgram() {
    setCustomPrograms((prev) => [
      ...prev,
      { name: "", date: "", time: "", notes: "", _k: ++keyRef.current },
    ]);
  }

  function updateCustomProgram(
    i: number,
    field: keyof CustomProgram,
    value: string,
  ) {
    setCustomPrograms((prev) => {
      const updated = [...prev];
      updated[i] = { ...updated[i], [field]: value };
      if (field === "name" && value.trim().length > 2) {
        updated[i]._savePrompt = true;
      }
      return updated;
    });
  }

  function removeCustomProgram(i: number) {
    setCustomPrograms((prev) => prev.filter((_, idx) => idx !== i));
  }

  function updateServiceRow(
    i: number,
    field: keyof ServiceRow,
    value: number | string | boolean,
  ) {
    setServiceRows((prev) => {
      const updated = [...prev];
      const row = { ...updated[i], [field]: value };
      row.total = row.quantity * row.rate;
      updated[i] = row;
      return updated;
    });
  }

  function addCustomService() {
    setCustomServices((prev) => [
      ...prev,
      {
        serviceId: "",
        serviceName: "",
        pricingType: "fixed",
        rate: 0,
        quantity: 1,
        total: 0,
        notes: "",
        category: "",
        _k: ++keyRef.current,
      },
    ]);
  }

  function updateCustomService(
    i: number,
    field: keyof InvoiceService,
    value: number | string,
  ) {
    setCustomServices((prev) => {
      const updated = [...prev];
      const row = { ...updated[i], [field]: value };
      row.total = Number(row.quantity) * Number(row.rate);
      updated[i] = row;
      return updated;
    });
  }

  function removeCustomService(i: number) {
    setCustomServices((prev) => prev.filter((_, idx) => idx !== i));
  }

  function toggleTeam(id: string) {
    setSelectedTeam((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  const createTeamMemberMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      if (!newMemberName.trim()) throw new Error("Name is required");
      const req: CreateTeamMemberRequest = {
        name: newMemberName.trim(),
        mobile: newMemberMobile.trim(),
        email: "",
        role: newMemberRole,
        skills: [],
        notes: "",
        dayRateWithCamera: 0,
        dayRateWithoutCamera: 0,
        cameraName: "",
        equipmentDetails: "",
        availability: "Available",
        equipment: {
          camera: false,
          lens: false,
          drone: false,
          lights: false,
          gimbal: false,
          battery: false,
          tripod: false,
        },
        photoUrl: "",
      };
      return backendApi.team.create(actor, req);
    },
    onSuccess: (member) => {
      refetchTeam();
      setSelectedTeam((prev) => [...prev, member.id]);
      setShowAddTeamModal(false);
      setNewMemberName("");
      setNewMemberMobile("");
      setNewMemberRole("Photographer");
      toast.success(`${member.name} added to team!`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const selectedPackage = packages.find((p) => p.id === selectedPackageId);

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      if (!clientName.trim()) throw new Error("Client name is required");
      if (!eventType) throw new Error("Event type is required");
      if (!whatsapp.trim()) throw new Error("WhatsApp number is required");

      const req: CreateInvoiceRequest = {
        clientId: selectedClientId,
        clientName: clientName.trim(),
        clientPhoto,
        whatsapp: whatsapp.trim(),
        alternatePhone,
        venueName,
        venueAddress,
        eventStartDate,
        eventEndDate,
        city,
        address,
        eventType:
          eventType === EventType.CUSTOM_EVENT && customEventName
            ? customEventName.trim()
            : eventType,
        weddingPrograms:
          eventType === EventType.WEDDING
            ? weddingPrograms.filter((p) => p.enabled)
            : [],
        customPrograms: customPrograms.map(
          ({ _k: _, _savePrompt: __, ...rest }) => rest,
        ),
        services: enabledServices.map((s) => ({
          ...s,
          category: (s as { category?: string }).category ?? "",
        })),
        teamMemberIds: selectedTeam,
        dealAmount,
        discount,
        advanceReceived,
        notes: paymentNotes,
        terms,
        gstEnabled,
        packageId: selectedPackageId || undefined,
        packageName: selectedPackage?.name,
        packageExtraCharges,
      };
      return backendApi.invoices.create(actor, req);
    },
    onSuccess: (invoice) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["nextInvoiceNumber"] });
      toast.success("Invoice created successfully!");
      navigate({ to: `/invoices/${invoice.id}` });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const keyRef = useRef(0);

  const filteredClients = clients.filter((c) =>
    c.name.toLowerCase().includes(clientSearch.toLowerCase()),
  );

  const sectionNum = (base: number) =>
    eventType === EventType.WEDDING ? base : base - 1;

  return (
    <AppLayout>
      <div
        data-ocid="create_invoice.page"
        className="max-w-4xl mx-auto space-y-6 pb-12"
      >
        {/* Page header */}
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-1"
            data-ocid="create_invoice.back_button"
            onClick={() => navigate({ to: "/invoices" })}
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>
          <div>
            <h2 className="text-2xl font-display font-bold text-foreground">
              Create Invoice
            </h2>
          </div>
        </div>

        {/* SECTION 1: Client Info */}
        <FormSection title="Client Information" number={1}>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Select Existing Client (optional)</Label>
              <div className="relative">
                <Input
                  data-ocid="create_invoice.client_search_input"
                  placeholder="Search clients…"
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                />
              </div>
              {clientSearch && filteredClients.length > 0 && (
                <div className="border border-border rounded-lg bg-card shadow-lg max-h-48 overflow-y-auto">
                  {filteredClients.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      className="w-full text-left px-4 py-2.5 hover:bg-muted/50 flex items-center gap-3 transition-colors"
                      onClick={() => {
                        handleClientSelect(c.id);
                        setClientSearch("");
                      }}
                    >
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                        {c.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{c.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.mobile}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="clientName">Client Name *</Label>
                <Input
                  id="clientName"
                  data-ocid="create_invoice.client_name_input"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Full name"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="invoiceNum">Invoice Number</Label>
                <Input
                  id="invoiceNum"
                  data-ocid="create_invoice.invoice_number_input"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  placeholder="Auto-generated (YYYY-MM-XXXX)"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="whatsapp">WhatsApp Number *</Label>
                <Input
                  id="whatsapp"
                  data-ocid="create_invoice.whatsapp_input"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+91 98765 43210"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="altPhone">Alternate Number</Label>
                <Input
                  id="altPhone"
                  data-ocid="create_invoice.alternate_phone_input"
                  value={alternatePhone}
                  onChange={(e) => setAlternatePhone(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="startDate">Event Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  data-ocid="create_invoice.start_date_input"
                  value={eventStartDate}
                  onChange={(e) => setEventStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="endDate">Event End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  data-ocid="create_invoice.end_date_input"
                  value={eventEndDate}
                  onChange={(e) => setEventEndDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  data-ocid="create_invoice.city_input"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Mumbai"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="clientPhoto">Client Photo URL</Label>
                <Input
                  id="clientPhoto"
                  data-ocid="create_invoice.client_photo_input"
                  value={clientPhoto}
                  onChange={(e) => setClientPhoto(e.target.value)}
                  placeholder="https://…"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">Client Address</Label>
              <Textarea
                id="address"
                data-ocid="create_invoice.address_input"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, locality, pincode"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="venueName">Event Venue Name</Label>
                <Input
                  id="venueName"
                  data-ocid="create_invoice.venue_name_input"
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="e.g. Grand Palace Banquet"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="venueAddress">Event Venue Address</Label>
                <Input
                  id="venueAddress"
                  data-ocid="create_invoice.venue_address_input"
                  value={venueAddress}
                  onChange={(e) => setVenueAddress(e.target.value)}
                  placeholder="Venue street / locality"
                />
              </div>
            </div>
          </div>
        </FormSection>

        {/* SECTION 2: Package Selection */}
        <FormSection title="Package" number={2}>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Select Package (optional)</Label>
              <Select
                value={selectedPackageId}
                onValueChange={handlePackageSelect}
              >
                <SelectTrigger data-ocid="create_invoice.package_select">
                  <SelectValue placeholder="No package — custom pricing" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No package — custom pricing</SelectItem>
                  {packages.map((pkg) => (
                    <SelectItem key={pkg.id} value={pkg.id}>
                      {pkg.name} — {formatCurrency(pkg.basePrice)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedPackage && (
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <Package2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground">
                      {selectedPackage.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedPackage.description}
                    </p>
                    <p className="text-sm font-bold text-primary mt-1">
                      {formatCurrency(selectedPackage.basePrice)}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => handlePackageSelect("")}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {selectedPackage.services.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                      Included Services
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedPackage.services.map((svc) => (
                        <Badge
                          key={svc.serviceName}
                          variant="secondary"
                          className="text-xs gap-1"
                        >
                          {svc.serviceName}
                          {svc.isLimited && (
                            <span className="text-muted-foreground">
                              ({Number(svc.includedQuantity)} incl.)
                            </span>
                          )}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Extra charges from package overages */}
            {packageExtraCharges.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-2">
                <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">
                  Package Extra Charges
                </p>
                {packageExtraCharges.map((c) => (
                  <div key={c.serviceName}>
                    <span className="text-foreground">
                      {c.serviceName}: {Number(c.actualQuantity)} used vs{" "}
                      {Number(c.expectedQuantity)} included
                    </span>
                    <span className="font-semibold text-amber-700">
                      +{formatCurrency(Number(c.extraTotal))}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </FormSection>

        {/* SECTION 3: Event Type */}
        <FormSection title="Event Type" number={3}>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Event Type *</Label>
              <Select value={eventType} onValueChange={setEventType}>
                <SelectTrigger data-ocid="create_invoice.event_type_select">
                  <SelectValue placeholder="Select event type…" />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {eventType === EventType.CUSTOM_EVENT && (
              <div className="bg-muted/30 rounded-lg p-4 space-y-3 border border-border">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Custom Event Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Event Name *</Label>
                    <Input
                      data-ocid="create_invoice.custom_event_name_input"
                      value={customEventName}
                      onChange={(e) => setCustomEventName(e.target.value)}
                      placeholder="e.g. Naming Ceremony"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Date</Label>
                    <Input
                      type="date"
                      data-ocid="create_invoice.custom_event_date_input"
                      value={customEventDate}
                      onChange={(e) => setCustomEventDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Time</Label>
                    <Input
                      type="time"
                      data-ocid="create_invoice.custom_event_time_input"
                      value={customEventTime}
                      onChange={(e) => setCustomEventTime(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Notes</Label>
                    <Input
                      data-ocid="create_invoice.custom_event_notes_input"
                      value={customEventNotes}
                      onChange={(e) => setCustomEventNotes(e.target.value)}
                      placeholder="Additional details…"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </FormSection>

        {/* SECTION 4: Wedding Workflow */}
        {eventType === EventType.WEDDING && (
          <FormSection title="Wedding Programs" number={4}>
            <div className="space-y-2">
              {weddingPrograms.map((prog, i) => (
                <div
                  key={prog.programType}
                  className={`border rounded-lg overflow-hidden transition-colors ${
                    prog.enabled
                      ? "border-primary/30 bg-primary/5"
                      : "border-border bg-background"
                  }`}
                >
                  <label
                    htmlFor={`wedding-prog-${prog.programType}`}
                    className="flex items-center gap-3 px-4 py-3 cursor-pointer"
                  >
                    <Checkbox
                      id={`wedding-prog-${prog.programType}`}
                      checked={prog.enabled}
                      onCheckedChange={(v) =>
                        updateWeddingProgram(i, "enabled", !!v)
                      }
                      data-ocid={`create_invoice.wedding_${prog.programType.toLowerCase().replace(/ /g, "_")}_checkbox`}
                    />
                    <span className="font-medium text-sm flex-1">
                      {prog.programType}
                    </span>
                    {prog.enabled && prog.date && (
                      <Badge
                        variant="secondary"
                        className="text-[10px] h-5 shrink-0"
                      >
                        {prog.date}
                      </Badge>
                    )}
                  </label>
                  {prog.enabled && (
                    <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border/50 pt-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Date</Label>
                        <Input
                          type="date"
                          value={prog.date}
                          onChange={(e) =>
                            updateWeddingProgram(i, "date", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Time</Label>
                        <Input
                          type="time"
                          value={prog.time}
                          onChange={(e) =>
                            updateWeddingProgram(i, "time", e.target.value)
                          }
                        />
                      </div>
                      {prog.programType === "Barat" && (
                        <>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Start Point</Label>
                            <Input
                              value={prog.startPoint}
                              onChange={(e) =>
                                updateWeddingProgram(
                                  i,
                                  "startPoint",
                                  e.target.value,
                                )
                              }
                              placeholder="Starting location"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Destination</Label>
                            <Input
                              value={prog.destination}
                              onChange={(e) =>
                                updateWeddingProgram(
                                  i,
                                  "destination",
                                  e.target.value,
                                )
                              }
                              placeholder="Destination venue"
                            />
                          </div>
                        </>
                      )}
                      <div className="sm:col-span-2 space-y-1.5">
                        <Label className="text-xs">Notes</Label>
                        <Textarea
                          value={prog.notes}
                          onChange={(e) =>
                            updateWeddingProgram(i, "notes", e.target.value)
                          }
                          rows={2}
                          placeholder="Additional details…"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </FormSection>
        )}

        {/* SECTION 5: Custom Programs */}
        <FormSection
          title="Custom Programs"
          number={eventType === EventType.WEDDING ? 5 : 4}
        >
          <div className="space-y-3">
            {customPrograms.map((prog, i) => (
              <div
                key={prog._k}
                className="border border-border rounded-lg p-4 space-y-3 bg-background"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">Program {i + 1}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive"
                    onClick={() => removeCustomProgram(i)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Program Name</Label>
                    <Input
                      value={prog.name}
                      onChange={(e) =>
                        updateCustomProgram(i, "name", e.target.value)
                      }
                      placeholder="e.g. Cocktail Party"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Date</Label>
                    <Input
                      type="date"
                      value={prog.date}
                      onChange={(e) =>
                        updateCustomProgram(i, "date", e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Time</Label>
                    <Input
                      type="time"
                      value={prog.time}
                      onChange={(e) =>
                        updateCustomProgram(i, "time", e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Notes</Label>
                    <Input
                      value={prog.notes}
                      onChange={(e) =>
                        updateCustomProgram(i, "notes", e.target.value)
                      }
                      placeholder="Details…"
                    />
                  </div>
                </div>
                {prog._savePrompt && prog.name.trim() && (
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/5 border border-primary/20">
                    <BookmarkPlus className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="text-xs text-muted-foreground flex-1">
                      Save &ldquo;{prog.name}&rdquo; to wedding templates?
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-6 text-xs px-2 border-primary/30 text-primary"
                      data-ocid={`create_invoice.save_template_button.${i + 1}`}
                      onClick={() => {
                        toast.success(
                          `"${prog.name}" saved to wedding templates`,
                        );
                        setCustomPrograms((prev) => {
                          const updated = [...prev];
                          updated[i] = { ...updated[i], _savePrompt: false };
                          return updated;
                        });
                      }}
                    >
                      Save
                    </Button>
                    <button
                      type="button"
                      className="text-xs text-muted-foreground hover:text-foreground"
                      onClick={() =>
                        setCustomPrograms((prev) => {
                          const updated = [...prev];
                          updated[i] = { ...updated[i], _savePrompt: false };
                          return updated;
                        })
                      }
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2"
              data-ocid="create_invoice.add_program_button"
              onClick={addCustomProgram}
            >
              <Plus className="w-4 h-4" /> Add Program
            </Button>
          </div>
        </FormSection>

        {/* SECTION 6: Services */}
        <FormSection title="Services" number={sectionNum(7)}>
          <div className="space-y-3">
            {serviceRows.map((row, i) => (
              <div
                key={row.serviceId}
                className={`border rounded-lg p-4 transition-colors ${
                  row.enabled
                    ? "border-primary/30 bg-primary/5"
                    : "border-border bg-background"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={row.enabled}
                      onCheckedChange={(v) => updateServiceRow(i, "enabled", v)}
                      data-ocid={`create_invoice.service_${row.serviceName.toLowerCase().replace(/ /g, "_")}_toggle`}
                    />
                    <div>
                      <p className="font-medium text-sm">{row.serviceName}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {row.pricingType}
                      </p>
                    </div>
                  </div>
                  {row.enabled && (
                    <span className="font-bold text-primary">
                      {formatCurrency(row.total)}
                    </span>
                  )}
                </div>
                {row.enabled && (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">
                        {row.pricingType === "per_hour"
                          ? "Hours"
                          : row.pricingType === "per_sheet"
                            ? "Sheets"
                            : "Qty"}
                      </Label>
                      <Input
                        type="number"
                        min="1"
                        value={row.quantity}
                        onChange={(e) =>
                          updateServiceRow(
                            i,
                            "quantity",
                            Number(e.target.value),
                          )
                        }
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Rate (₹)</Label>
                      <Input
                        type="number"
                        min="0"
                        value={row.rate}
                        onChange={(e) =>
                          updateServiceRow(i, "rate", Number(e.target.value))
                        }
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Total</Label>
                      <Input
                        value={formatCurrency(row.total)}
                        readOnly
                        className="h-8 text-sm bg-muted"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
            {customServices.map((svc, i) => (
              <div
                key={svc._k}
                className="border border-dashed border-border rounded-lg p-4 space-y-3 bg-background"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">
                    Custom Service
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive"
                    onClick={() => removeCustomService(i)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <Label className="text-xs">Service Name</Label>
                    <Input
                      value={svc.serviceName}
                      onChange={(e) =>
                        updateCustomService(i, "serviceName", e.target.value)
                      }
                      placeholder="Service description"
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Qty</Label>
                    <Input
                      type="number"
                      min="1"
                      value={svc.quantity}
                      onChange={(e) =>
                        updateCustomService(
                          i,
                          "quantity",
                          Number(e.target.value),
                        )
                      }
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Rate (₹)</Label>
                    <Input
                      type="number"
                      min="0"
                      value={svc.rate}
                      onChange={(e) =>
                        updateCustomService(i, "rate", Number(e.target.value))
                      }
                      className="h-8 text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2"
                data-ocid="create_invoice.add_custom_service_button"
                onClick={addCustomService}
              >
                <Plus className="w-4 h-4" /> Add Custom Service
              </Button>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Services Total</p>
                <p className="font-bold text-foreground">
                  {formatCurrency(servicesTotal)}
                </p>
              </div>
            </div>
          </div>
        </FormSection>

        {/* SECTION 7: Team */}
        <FormSection title="Team Assignment" number={sectionNum(8)}>
          <div className="space-y-3">
            {teamMembers.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No team members found.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {teamMembers.map((member) => (
                  <label
                    key={member.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedTeam.includes(member.id)
                        ? "border-primary/40 bg-primary/5"
                        : "border-border bg-background hover:bg-muted/30"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedTeam.includes(member.id)}
                      onChange={() => toggleTeam(member.id)}
                      className="accent-primary"
                      data-ocid={`create_invoice.team_${member.id}_checkbox`}
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">
                        {member.name}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs text-muted-foreground">
                          {member.role}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] h-4 px-1.5 ${
                            member.availability === "available"
                              ? "border-green-300 text-green-600"
                              : "border-yellow-300 text-yellow-600"
                          }`}
                        >
                          {member.availability}
                        </Badge>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2 text-primary border-primary/30"
              data-ocid="create_invoice.add_team_member_button"
              onClick={() => setShowAddTeamModal(true)}
            >
              <UserPlus className="w-4 h-4" /> Add New Member
            </Button>
          </div>
        </FormSection>

        {/* SECTION 8: Payment */}
        <FormSection title="Payment Summary" number={sectionNum(9)}>
          <div className="space-y-4">
            {/* GST toggle */}
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div>
                <p className="font-medium text-sm">Apply GST ({gstPct}%)</p>
                <p className="text-xs text-muted-foreground">
                  GST from studio profile settings
                </p>
              </div>
              <Switch
                checked={gstEnabled}
                onCheckedChange={setGstEnabled}
                data-ocid="create_invoice.gst_toggle"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="dealAmount">Total Deal Amount (₹) *</Label>
                <Input
                  id="dealAmount"
                  type="number"
                  min="0"
                  data-ocid="create_invoice.deal_amount_input"
                  value={dealAmount || ""}
                  onChange={(e) => setDealAmount(Number(e.target.value))}
                  placeholder="0"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="discount">Discount (₹)</Label>
                <Input
                  id="discount"
                  type="number"
                  min="0"
                  data-ocid="create_invoice.discount_input"
                  value={discount || ""}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  placeholder="0"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="advance">Advance Received (₹)</Label>
                <Input
                  id="advance"
                  type="number"
                  min="0"
                  data-ocid="create_invoice.advance_input"
                  value={advanceReceived || ""}
                  onChange={(e) => setAdvanceReceived(Number(e.target.value))}
                  placeholder="0"
                />
                {grandTotal > 0 && (
                  <p className="text-xs text-amber-600 flex items-center gap-1">
                    <span>⚠️</span>
                    Min. advance: <strong>{formatCurrency(minAdvance)}</strong>
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="payNotes">Payment Notes</Label>
                <Input
                  id="payNotes"
                  data-ocid="create_invoice.payment_notes_input"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="UPI, cash, etc."
                />
              </div>
            </div>

            {/* Calculated summary */}
            <div className="bg-muted/40 rounded-lg p-4 space-y-2">
              <SummaryRow
                label="Deal Amount"
                value={formatCurrency(dealAmount)}
              />
              {discount > 0 && (
                <SummaryRow
                  label="Discount"
                  value={`-${formatCurrency(discount)}`}
                  className="text-green-600"
                />
              )}
              {extraChargesTotal > 0 && (
                <SummaryRow
                  label="Package Extra Charges"
                  value={`+${formatCurrency(extraChargesTotal)}`}
                  className="text-amber-600"
                />
              )}
              <SummaryRow label="Subtotal" value={formatCurrency(subtotal)} />
              {gstEnabled && gstPct > 0 && (
                <SummaryRow
                  label={`GST (${gstPct}%)`}
                  value={formatCurrency(gstAmount)}
                />
              )}
              <div className="border-t border-border pt-2">
                <SummaryRow
                  label="Grand Total"
                  value={formatCurrency(grandTotal)}
                  className="font-bold text-foreground text-base"
                />
              </div>
              <SummaryRow
                label="Advance Paid"
                value={formatCurrency(advanceReceived)}
                className="text-green-600"
              />
              <SummaryRow
                label="Balance Due"
                value={formatCurrency(balance)}
                className={
                  balance > 0
                    ? "font-bold text-destructive text-base"
                    : "font-bold text-green-600 text-base"
                }
              />
            </div>

            {/* Auto-generated installment schedule — no button needed */}
            {installments.length > 0 && (
              <div className="border border-border rounded-lg overflow-hidden">
                <div className="bg-muted/40 px-4 py-2 border-b border-border">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Payment Schedule (Auto-Generated)
                  </p>
                </div>
                <div className="divide-y divide-border">
                  {installments.map((inst, i) => (
                    <div
                      key={`${inst.date}-${i}`}
                      className="flex items-center justify-between px-4 py-3"
                      data-ocid={`create_invoice.installment.${i + 1}`}
                    >
                      <div>
                        <p className="font-medium text-sm">{inst.label}</p>
                        <p className="text-xs text-muted-foreground">
                          Due: {inst.date}
                        </p>
                      </div>
                      <div className="text-right flex items-center gap-2">
                        <span className="font-bold text-foreground">
                          {formatCurrency(inst.amount)}
                        </span>
                        {inst.isPaid ? (
                          <Badge
                            variant="outline"
                            className="text-[10px] border-green-300 text-green-600"
                          >
                            Paid
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-[10px] border-yellow-300 text-yellow-600"
                          >
                            Pending
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </FormSection>

        {/* SECTION 9: Terms */}
        <FormSection title="Terms & Conditions" number={sectionNum(10)}>
          <div className="space-y-1.5">
            <Label htmlFor="terms">Terms & Conditions</Label>
            <Textarea
              id="terms"
              data-ocid="create_invoice.terms_textarea"
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              rows={6}
            />
          </div>
        </FormSection>

        {/* Submit */}
        <Button
          type="button"
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-base font-semibold"
          data-ocid="create_invoice.submit_button"
          disabled={createMutation.isPending}
          onClick={() => createMutation.mutate()}
        >
          {createMutation.isPending ? "Creating Invoice…" : "Create Invoice"}
        </Button>
      </div>

      {/* Quick create team member modal */}
      <Dialog open={showAddTeamModal} onOpenChange={setShowAddTeamModal}>
        <DialogContent
          data-ocid="create_invoice.add_team_dialog"
          className="sm:max-w-sm"
        >
          <DialogHeader>
            <DialogTitle>Add Team Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input
                data-ocid="create_invoice.new_member_name_input"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                placeholder="e.g. Mohit Sharma"
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <Label>Mobile</Label>
              <Input
                data-ocid="create_invoice.new_member_mobile_input"
                value={newMemberMobile}
                onChange={(e) => setNewMemberMobile(e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={newMemberRole} onValueChange={setNewMemberRole}>
                <SelectTrigger data-ocid="create_invoice.new_member_role_select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[
                    "Photographer",
                    "Videographer",
                    "Drone Pilot",
                    "Editor",
                    "Assistant",
                    "Album Designer",
                  ].map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              data-ocid="create_invoice.add_team_cancel_button"
              onClick={() => setShowAddTeamModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              data-ocid="create_invoice.add_team_confirm_button"
              disabled={createTeamMemberMutation.isPending}
              onClick={() => createTeamMemberMutation.mutate()}
            >
              {createTeamMemberMutation.isPending ? "Adding…" : "Add & Assign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

function FormSection({
  title,
  number,
  children,
}: { title: string; number: number; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="bg-muted/30 border-b border-border px-5 py-3 flex items-center gap-3">
        <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0">
          {number}
        </div>
        <h3 className="font-display font-semibold text-foreground">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function SummaryRow({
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
