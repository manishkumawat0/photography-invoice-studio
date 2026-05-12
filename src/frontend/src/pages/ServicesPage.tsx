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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { backendApi, useBackend } from "@/lib/backend";
import { formatCurrency } from "@/lib/utils";
import type {
  CreatePackageRequest,
  CreateServiceRequest,
  Package,
  PackageService,
  Service,
  UpdatePackageRequest,
  UpdateServiceRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  BoxIcon,
  Camera,
  Edit2,
  Layers,
  Package as PackageIcon,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

// ─── Constants ──────────────────────────────────────────────────────────────

const CATEGORIES = [
  { value: "photography", label: "Photography" },
  { value: "videography", label: "Videography" },
  { value: "cinematic", label: "Cinematic" },
  { value: "drone", label: "Drone" },
  { value: "traditional", label: "Traditional" },
  { value: "pre_wedding", label: "Pre Wedding" },
  { value: "reel", label: "Reel" },
  { value: "editing", label: "Editing" },
  { value: "album", label: "Album" },
  { value: "travel", label: "Travel" },
  { value: "traditional_video", label: "Traditional Video" },
  { value: "custom", label: "Custom" },
] as const;

const PRICING_TYPES = [
  { value: "fixed", label: "Fixed" },
  { value: "per_hour", label: "Per Hour" },
  { value: "per_sheet", label: "Per Sheet" },
] as const;

const CATEGORY_COLORS: Record<string, string> = {
  photography: "bg-red-100 text-red-700 border-red-200",
  videography: "bg-blue-100 text-blue-700 border-blue-200",
  cinematic: "bg-violet-100 text-violet-700 border-violet-200",
  drone: "bg-purple-100 text-purple-700 border-purple-200",
  traditional: "bg-amber-100 text-amber-700 border-amber-200",
  pre_wedding: "bg-pink-100 text-pink-700 border-pink-200",
  reel: "bg-orange-100 text-orange-700 border-orange-200",
  editing: "bg-cyan-100 text-cyan-700 border-cyan-200",
  album: "bg-yellow-100 text-yellow-700 border-yellow-200",
  travel: "bg-green-100 text-green-700 border-green-200",
  traditional_video: "bg-indigo-100 text-indigo-700 border-indigo-200",
  custom: "bg-muted text-muted-foreground border-border",
};

const PRICING_TYPE_COLORS: Record<string, string> = {
  fixed: "bg-emerald-100 text-emerald-700 border-emerald-200",
  per_hour: "bg-sky-100 text-sky-700 border-sky-200",
  per_sheet: "bg-violet-100 text-violet-700 border-violet-200",
};

function getCategoryLabel(val: string): string {
  return CATEGORIES.find((c) => c.value === val)?.label ?? val;
}

function getPricingLabel(val: string): string {
  return PRICING_TYPES.find((p) => p.value === val)?.label ?? val;
}

function getPricingUnit(pricingType: string): string {
  if (pricingType === "per_hour") return "hr";
  if (pricingType === "per_sheet") return "sheet";
  return "";
}

// ─── Service Form ────────────────────────────────────────────────────────────

interface ServiceFormValues {
  name: string;
  description: string;
  category: string;
  pricingType: string;
  basePrice: number;
  isActive: boolean;
}

function defaultServiceValues(): ServiceFormValues {
  return {
    name: "",
    description: "",
    category: "photography",
    pricingType: "fixed",
    basePrice: 0,
    isActive: true,
  };
}

interface ServiceModalProps {
  open: boolean;
  onClose: () => void;
  editing?: Service;
  onSaved: () => void;
}

function ServiceModal({ open, onClose, editing, onSaved }: ServiceModalProps) {
  const { actor } = useBackend();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    defaultValues: editing
      ? {
          name: editing.name,
          description: editing.description,
          category: editing.category,
          pricingType: editing.pricingType,
          basePrice: editing.basePrice,
          isActive: editing.isActive,
        }
      : defaultServiceValues(),
  });

  async function onSubmit(data: ServiceFormValues) {
    if (!actor) return;
    try {
      if (editing) {
        const req: UpdateServiceRequest = { id: editing.id, ...data };
        await backendApi.services.update(actor, req);
        toast.success("Service updated successfully");
      } else {
        const req: CreateServiceRequest = { ...data };
        await backendApi.services.create(actor, req);
        toast.success("Service created successfully");
      }
      onSaved();
      onClose();
      reset(defaultServiceValues());
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save service",
      );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) {
          onClose();
          reset(defaultServiceValues());
        }
      }}
    >
      <DialogContent className="max-w-md" data-ocid="services.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">
            {editing ? "Edit Service" : "Add New Service"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="svc-name">Service Name *</Label>
            <Input
              id="svc-name"
              placeholder="e.g. Wedding Photography"
              data-ocid="services.name.input"
              {...register("name", { required: "Name is required" })}
            />
            {errors.name && (
              <p
                className="text-xs text-destructive"
                data-ocid="services.name.field_error"
              >
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="svc-desc">Description</Label>
            <Textarea
              id="svc-desc"
              placeholder="Brief description…"
              rows={2}
              data-ocid="services.description.textarea"
              {...register("description")}
            />
          </div>

          {/* Category + Pricing Type row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger data-ocid="services.category.select">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Pricing Type *</Label>
              <Controller
                name="pricingType"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger data-ocid="services.pricing_type.select">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRICING_TYPES.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {/* Base Price */}
          <div className="space-y-1.5">
            <Label htmlFor="svc-price">Base Price (₹) *</Label>
            <Input
              id="svc-price"
              type="number"
              min={0}
              step={100}
              placeholder="0"
              data-ocid="services.base_price.input"
              {...register("basePrice", {
                required: "Price is required",
                valueAsNumber: true,
                min: { value: 0, message: "Price must be ≥ 0" },
              })}
            />
            {errors.basePrice && (
              <p
                className="text-xs text-destructive"
                data-ocid="services.price.field_error"
              >
                {errors.basePrice.message}
              </p>
            )}
          </div>

          {/* Active toggle */}
          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="svc-active"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-ocid="services.is_active.checkbox"
                />
                <Label htmlFor="svc-active" className="cursor-pointer">
                  Active (available in invoices)
                </Label>
              </div>
            )}
          />

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="services.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary text-primary-foreground"
              data-ocid="services.submit_button"
            >
              {isSubmitting
                ? "Saving…"
                : editing
                  ? "Update Service"
                  : "Add Service"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Delete Confirm ───────────────────────────────────────────────────────────

interface DeleteConfirmProps {
  open: boolean;
  itemName: string;
  itemType?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}

function DeleteConfirm({
  open,
  itemName,
  itemType = "Service",
  onConfirm,
  onCancel,
  isDeleting,
}: DeleteConfirmProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onCancel();
      }}
    >
      <DialogContent className="max-w-sm" data-ocid="services.delete.dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Delete {itemType}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-foreground">{itemName}</span>?{" "}
          This action cannot be undone.
        </p>
        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            data-ocid="services.delete.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={onConfirm}
            data-ocid="services.delete.confirm_button"
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Seed Confirm ─────────────────────────────────────────────────────────────

interface SeedConfirmProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading: boolean;
}

function SeedConfirm({
  open,
  onConfirm,
  onCancel,
  isLoading,
}: SeedConfirmProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onCancel();
      }}
    >
      <DialogContent className="max-w-sm" data-ocid="services.seed.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">
            Load Default Services
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          This will add standard photography studio services to your catalog.
          Existing services will not be affected.
        </p>
        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            data-ocid="services.seed.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="bg-primary text-primary-foreground"
            data-ocid="services.seed.confirm_button"
          >
            {isLoading ? "Loading…" : "Load Defaults"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Package Service Chip ─────────────────────────────────────────────────────

function PackageServiceChip({ svc }: { svc: PackageService }) {
  const qty = Number(svc.includedQuantity);
  const rate = Number(svc.extraChargeRate);
  const unit = getPricingUnit(svc.pricingType);

  let label = svc.serviceName;
  if (svc.isLimited && qty > 0) {
    label += ` (${qty}${unit ? ` ${unit}s` : ""})`;
  } else if (!svc.isLimited) {
    label += " (unlimited)";
  }

  const extraLabel =
    svc.isLimited && rate > 0
      ? `+₹${formatCurrency(rate).replace("₹", "").trim()}/${unit || "unit"}`
      : null;

  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-primary/8 text-primary border border-primary/20">
      {label}
      {extraLabel && (
        <span className="text-muted-foreground font-normal">{extraLabel}</span>
      )}
    </span>
  );
}

// ─── Package Form ─────────────────────────────────────────────────────────────

interface PackageServiceFormRow {
  serviceName: string;
  pricingType: string;
  includedQuantity: number;
  extraChargeRate: number;
  isLimited: boolean;
}

interface PackageFormValues {
  name: string;
  description: string;
  basePrice: number;
  services: PackageServiceFormRow[];
}

function defaultPackageValues(): PackageFormValues {
  return {
    name: "",
    description: "",
    basePrice: 0,
    services: [],
  };
}

function packageToFormValues(pkg: Package): PackageFormValues {
  return {
    name: pkg.name,
    description: pkg.description,
    basePrice: pkg.basePrice,
    services: pkg.services.map((s) => ({
      serviceName: s.serviceName,
      pricingType: s.pricingType,
      includedQuantity: Number(s.includedQuantity),
      extraChargeRate: Number(s.extraChargeRate),
      isLimited: s.isLimited,
    })),
  };
}

interface PackageModalProps {
  open: boolean;
  onClose: () => void;
  editing?: Package;
  onSaved: () => void;
}

function PackageModal({ open, onClose, editing, onSaved }: PackageModalProps) {
  const { actor } = useBackend();
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PackageFormValues>({
    defaultValues: editing
      ? packageToFormValues(editing)
      : defaultPackageValues(),
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "services",
  });

  async function onSubmit(data: PackageFormValues) {
    if (!actor) return;
    try {
      const services: PackageService[] = data.services.map((s) => ({
        serviceName: s.serviceName,
        pricingType: s.pricingType,
        includedQuantity: BigInt(Math.max(0, Math.round(s.includedQuantity))),
        extraChargeRate: BigInt(Math.max(0, Math.round(s.extraChargeRate))),
        isLimited: s.isLimited,
      }));

      if (editing) {
        const req: UpdatePackageRequest = {
          id: editing.id,
          name: data.name,
          description: data.description,
          basePrice: data.basePrice,
          services,
        };
        await backendApi.packages.update(actor, req);
        toast.success("Package updated successfully");
      } else {
        const req: CreatePackageRequest = {
          name: data.name,
          description: data.description,
          basePrice: data.basePrice,
          services,
        };
        await backendApi.packages.create(actor, req);
        toast.success("Package created successfully");
      }
      onSaved();
      onClose();
      reset(defaultPackageValues());
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save package",
      );
    }
  }

  const addServiceRow = () =>
    append({
      serviceName: "",
      pricingType: "fixed",
      includedQuantity: 0,
      extraChargeRate: 0,
      isLimited: false,
    });

  const watchedServices = watch("services");

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) {
          onClose();
          reset(defaultPackageValues());
        }
      }}
    >
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        data-ocid="packages.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display">
            {editing ? "Edit Package" : "Add New Package"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Package Name */}
          <div className="space-y-1.5">
            <Label htmlFor="pkg-name">Package Name *</Label>
            <Input
              id="pkg-name"
              placeholder="e.g. Silver Wedding Package"
              data-ocid="packages.name.input"
              {...register("name", { required: "Package name is required" })}
            />
            {errors.name && (
              <p
                className="text-xs text-destructive"
                data-ocid="packages.name.field_error"
              >
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Base Price */}
          <div className="space-y-1.5">
            <Label htmlFor="pkg-price">Base Price (₹) *</Label>
            <Input
              id="pkg-price"
              type="number"
              min={0}
              step={1000}
              placeholder="40000"
              data-ocid="packages.base_price.input"
              {...register("basePrice", {
                required: "Price is required",
                valueAsNumber: true,
                min: { value: 0, message: "Price must be ≥ 0" },
              })}
            />
            {errors.basePrice && (
              <p
                className="text-xs text-destructive"
                data-ocid="packages.price.field_error"
              >
                {errors.basePrice.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="pkg-desc">Description</Label>
            <Textarea
              id="pkg-desc"
              placeholder="Describe what this package covers…"
              rows={2}
              data-ocid="packages.description.textarea"
              {...register("description")}
            />
          </div>

          {/* Services section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold">Included Services</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5 h-8 text-xs"
                onClick={addServiceRow}
                data-ocid="packages.add_service_button"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Service
              </Button>
            </div>

            {fields.length === 0 && (
              <div className="rounded-xl border-2 border-dashed border-border bg-muted/30 py-6 text-center">
                <p className="text-sm text-muted-foreground">
                  No services added yet. Click{" "}
                  <span className="font-medium text-foreground">
                    Add Service
                  </span>{" "}
                  to include services in this package.
                </p>
              </div>
            )}

            {fields.map((field, idx) => (
              <div
                key={field.id}
                className="rounded-xl border border-border bg-muted/20 p-3 space-y-3"
                data-ocid={`packages.service_row.${idx + 1}`}
              >
                {/* Row header */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Service {idx + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-destructive"
                    onClick={() => remove(idx)}
                    data-ocid={`packages.remove_service_button.${idx + 1}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>

                {/* Service name + pricing type */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Service Name *</Label>
                    <Input
                      placeholder="e.g. Album"
                      className="h-8 text-sm"
                      data-ocid={`packages.service_name.${idx + 1}`}
                      {...register(`services.${idx}.serviceName`, {
                        required: "Required",
                      })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Pricing Type</Label>
                    <Controller
                      name={`services.${idx}.pricingType`}
                      control={control}
                      render={({ field: f }) => (
                        <Select value={f.value} onValueChange={f.onChange}>
                          <SelectTrigger
                            className="h-8 text-sm"
                            data-ocid={`packages.service_pricing_type.${idx + 1}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {PRICING_TYPES.map((p) => (
                              <SelectItem key={p.value} value={p.value}>
                                {p.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                </div>

                {/* Limited toggle + quantity + rate */}
                <div className="grid grid-cols-3 gap-3 items-end">
                  <div className="space-y-1">
                    <Label className="text-xs">Included Qty</Label>
                    <Input
                      type="number"
                      min={0}
                      className="h-8 text-sm"
                      placeholder="0"
                      disabled={!watchedServices[idx]?.isLimited}
                      data-ocid={`packages.service_qty.${idx + 1}`}
                      {...register(`services.${idx}.includedQuantity`, {
                        valueAsNumber: true,
                        min: 0,
                      })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Extra Charge (₹/unit)</Label>
                    <Input
                      type="number"
                      min={0}
                      className="h-8 text-sm"
                      placeholder="0"
                      disabled={!watchedServices[idx]?.isLimited}
                      data-ocid={`packages.service_extra_rate.${idx + 1}`}
                      {...register(`services.${idx}.extraChargeRate`, {
                        valueAsNumber: true,
                        min: 0,
                      })}
                    />
                  </div>
                  <Controller
                    name={`services.${idx}.isLimited`}
                    control={control}
                    render={({ field: f }) => (
                      <div className="flex items-center gap-1.5 pb-1">
                        <Checkbox
                          id={`pkg-svc-limited-${idx}`}
                          checked={f.value}
                          onCheckedChange={f.onChange}
                          data-ocid={`packages.service_limited.${idx + 1}`}
                        />
                        <Label
                          htmlFor={`pkg-svc-limited-${idx}`}
                          className="text-xs cursor-pointer"
                        >
                          Has limit
                        </Label>
                      </div>
                    )}
                  />
                </div>
              </div>
            ))}
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="packages.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary text-primary-foreground"
              data-ocid="packages.submit_button"
            >
              {isSubmitting
                ? "Saving…"
                : editing
                  ? "Update Package"
                  : "Create Package"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Package Card ─────────────────────────────────────────────────────────────

interface PackageCardProps {
  pkg: Package;
  idx: number;
  onEdit: (pkg: Package) => void;
  onDelete: (pkg: Package) => void;
}

function PackageCard({ pkg, idx, onEdit, onDelete }: PackageCardProps) {
  return (
    <div
      className="rounded-2xl border border-border bg-card shadow-sm p-5 space-y-4 hover:shadow-md transition-shadow"
      data-ocid={`packages.item.${idx}`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <BoxIcon className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-foreground text-base leading-snug">
              {pkg.name}
            </h3>
            {pkg.description && (
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                {pkg.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => onEdit(pkg)}
            data-ocid={`packages.edit_button.${idx}`}
          >
            <Edit2 className="w-4 h-4" />
            <span className="sr-only">Edit</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(pkg)}
            data-ocid={`packages.delete_button.${idx}`}
          >
            <Trash2 className="w-4 h-4" />
            <span className="sr-only">Delete</span>
          </Button>
        </div>
      </div>

      {/* Price row */}
      <div className="flex items-center gap-3">
        <span className="text-xl font-bold font-display text-primary">
          {formatCurrency(pkg.basePrice)}
        </span>
        <Badge
          variant="outline"
          className="text-xs bg-primary/5 text-primary border-primary/20"
        >
          {pkg.services.length} service{pkg.services.length !== 1 ? "s" : ""}{" "}
          included
        </Badge>
      </div>

      {/* Service chips */}
      {pkg.services.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {pkg.services.map((s) => (
            <PackageServiceChip key={s.serviceName} svc={s} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

type ActiveTab = "services" | "packages";

export default function ServicesPage() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<ActiveTab>("services");

  // Service state
  const [addOpen, setAddOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<Service | undefined>();
  const [seedOpen, setSeedOpen] = useState(false);

  // Package state
  const [pkgAddOpen, setPkgAddOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<Package | undefined>();
  const [pkgDeleteTarget, setPkgDeleteTarget] = useState<Package | undefined>();

  // ─── Queries ─────────────────────────────────────────────────────────────

  const { data: services, isLoading: isLoadingServices } = useQuery<Service[]>({
    queryKey: ["services"],
    queryFn: async () => {
      if (!actor) return [];
      return backendApi.services.getAll(actor);
    },
    enabled: !!actor,
  });

  const { data: packages, isLoading: isLoadingPackages } = useQuery<Package[]>({
    queryKey: ["packages"],
    queryFn: async () => {
      if (!actor) return [];
      return backendApi.packages.getAll(actor);
    },
    enabled: !!actor,
  });

  // ─── Service Mutations ────────────────────────────────────────────────────

  const toggleMutation = useMutation({
    mutationFn: async (svc: Service) => {
      if (!actor) throw new Error("Not connected");
      const req: UpdateServiceRequest = {
        id: svc.id,
        name: svc.name,
        description: svc.description,
        category: svc.category,
        pricingType: svc.pricingType,
        basePrice: svc.basePrice,
        isActive: !svc.isActive,
      };
      return backendApi.services.update(actor, req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to toggle service",
      );
    },
  });

  const deleteSvcMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return backendApi.services.delete(actor, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success("Service deleted");
      setDeleteTarget(undefined);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete service",
      );
    },
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return backendApi.services.seedDefaults(actor);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success("Default services loaded!");
      setSeedOpen(false);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to load defaults",
      );
    },
  });

  // ─── Package Mutations ────────────────────────────────────────────────────

  const deletePkgMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return backendApi.packages.delete(actor, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      toast.success("Package deleted");
      setPkgDeleteTarget(undefined);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete package",
      );
    },
  });

  // ─── Derived ──────────────────────────────────────────────────────────────

  const svcList = services ?? [];
  const pkgList = packages ?? [];

  const priceUnit = (pricingType: string) => {
    if (pricingType === "per_hour") return "/hr";
    if (pricingType === "per_sheet") return "/sheet";
    return "";
  };

  return (
    <AppLayout>
      <div className="space-y-6" data-ocid="services.page">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-display font-bold text-foreground">
              {activeTab === "services" ? (
                <>
                  Services
                  {svcList.length > 0 && (
                    <span className="ml-2 text-base font-normal text-muted-foreground">
                      ({svcList.length})
                    </span>
                  )}
                </>
              ) : (
                <>
                  Packages
                  {pkgList.length > 0 && (
                    <span className="ml-2 text-base font-normal text-muted-foreground">
                      ({pkgList.length})
                    </span>
                  )}
                </>
              )}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {activeTab === "services"
                ? "Manage your photography studio service catalog"
                : "Create bundles with included limits and auto extra charges"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === "services" && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2"
                  onClick={() => setSeedOpen(true)}
                  data-ocid="services.load_defaults_button"
                >
                  <RefreshCw className="w-4 h-4" />
                  Load Defaults
                </Button>
                <Button
                  type="button"
                  className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => setAddOpen(true)}
                  data-ocid="services.add_button"
                >
                  <Plus className="w-4 h-4" />
                  Add Service
                </Button>
              </>
            )}
            {activeTab === "packages" && (
              <Button
                type="button"
                className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => setPkgAddOpen(true)}
                data-ocid="packages.add_button"
              >
                <Plus className="w-4 h-4" />
                Add Package
              </Button>
            )}
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-1 p-1 rounded-xl bg-muted/40 border border-border w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("services")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "services"
                ? "bg-card text-foreground shadow-sm border border-border"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-ocid="services.tab"
          >
            <PackageIcon className="w-4 h-4" />
            Services
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("packages")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "packages"
                ? "bg-card text-foreground shadow-sm border border-border"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-ocid="packages.tab"
          >
            <Layers className="w-4 h-4" />
            Packages
          </button>
        </div>

        {/* ═══ SERVICES TAB ═══════════════════════════════════════════════════ */}
        {activeTab === "services" &&
          (isLoadingServices ? (
            <div className="space-y-3" data-ocid="services.loading_state">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : svcList.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border-2 border-dashed border-border bg-muted/30"
              data-ocid="services.empty_state"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Camera className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-display font-semibold text-foreground mb-2">
                No services yet
              </h3>
              <p className="text-sm text-muted-foreground max-w-xs mb-6">
                Add custom services or click{" "}
                <span className="font-medium text-foreground">
                  Load Defaults
                </span>{" "}
                to add standard photography studio services.
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSeedOpen(true)}
                  data-ocid="services.empty.load_defaults_button"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Load Defaults
                </Button>
                <Button
                  type="button"
                  className="bg-primary text-primary-foreground"
                  onClick={() => setAddOpen(true)}
                  data-ocid="services.empty.add_button"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Service
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="text-left font-semibold text-muted-foreground px-5 py-3">
                        Name
                      </th>
                      <th className="text-left font-semibold text-muted-foreground px-4 py-3">
                        Category
                      </th>
                      <th className="text-left font-semibold text-muted-foreground px-4 py-3">
                        Pricing
                      </th>
                      <th className="text-right font-semibold text-muted-foreground px-4 py-3">
                        Base Price
                      </th>
                      <th className="text-center font-semibold text-muted-foreground px-4 py-3">
                        Status
                      </th>
                      <th className="text-right font-semibold text-muted-foreground px-5 py-3">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {svcList.map((svc, idx) => (
                      <tr
                        key={svc.id}
                        className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                        data-ocid={`services.item.${idx + 1}`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                              <PackageIcon className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">
                                {svc.name}
                              </p>
                              {svc.description && (
                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                  {svc.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Badge
                            variant="outline"
                            className={`text-xs font-medium ${
                              CATEGORY_COLORS[svc.category] ??
                              CATEGORY_COLORS.custom
                            }`}
                          >
                            {getCategoryLabel(svc.category)}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <Badge
                            variant="outline"
                            className={`text-xs font-medium ${
                              PRICING_TYPE_COLORS[svc.pricingType] ??
                              PRICING_TYPE_COLORS.fixed
                            }`}
                          >
                            {getPricingLabel(svc.pricingType)}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-right font-semibold text-foreground">
                          {formatCurrency(svc.basePrice)}
                          {priceUnit(svc.pricingType) && (
                            <span className="text-xs text-muted-foreground font-normal">
                              {priceUnit(svc.pricingType)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => toggleMutation.mutate(svc)}
                            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                              svc.isActive
                                ? "bg-green-100 text-green-700 border-green-200 hover:bg-green-200"
                                : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
                            }`}
                            data-ocid={`services.toggle.${idx + 1}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                svc.isActive
                                  ? "bg-green-500"
                                  : "bg-muted-foreground"
                              }`}
                            />
                            {svc.isActive ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              onClick={() => setEditingService(svc)}
                              data-ocid={`services.edit_button.${idx + 1}`}
                            >
                              <Edit2 className="w-4 h-4" />
                              <span className="sr-only">Edit</span>
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => setDeleteTarget(svc)}
                              data-ocid={`services.delete_button.${idx + 1}`}
                            >
                              <Trash2 className="w-4 h-4" />
                              <span className="sr-only">Delete</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <div className="md:hidden divide-y divide-border">
                {svcList.map((svc, idx) => (
                  <div
                    key={svc.id}
                    className="p-4 space-y-3"
                    data-ocid={`services.item.${idx + 1}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                          <PackageIcon className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">
                            {svc.name}
                          </p>
                          {svc.description && (
                            <p className="text-xs text-muted-foreground line-clamp-1">
                              {svc.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => setEditingService(svc)}
                          data-ocid={`services.mobile.edit_button.${idx + 1}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(svc)}
                          data-ocid={`services.mobile.delete_button.${idx + 1}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 items-center">
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          CATEGORY_COLORS[svc.category] ??
                          CATEGORY_COLORS.custom
                        }`}
                      >
                        {getCategoryLabel(svc.category)}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          PRICING_TYPE_COLORS[svc.pricingType] ??
                          PRICING_TYPE_COLORS.fixed
                        }`}
                      >
                        {getPricingLabel(svc.pricingType)}
                      </Badge>
                      <span className="text-sm font-semibold text-foreground ml-auto">
                        {formatCurrency(svc.basePrice)}
                        <span className="text-xs text-muted-foreground font-normal">
                          {priceUnit(svc.pricingType)}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleMutation.mutate(svc)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border transition-colors ${
                          svc.isActive
                            ? "bg-green-100 text-green-700 border-green-200"
                            : "bg-muted text-muted-foreground border-border"
                        }`}
                        data-ocid={`services.mobile.toggle.${idx + 1}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${svc.isActive ? "bg-green-500" : "bg-muted-foreground"}`}
                        />
                        {svc.isActive ? "Active" : "Inactive"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

        {/* ═══ PACKAGES TAB ════════════════════════════════════════════════════ */}
        {activeTab === "packages" &&
          (isLoadingPackages ? (
            <div className="space-y-3" data-ocid="packages.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full rounded-2xl" />
              ))}
            </div>
          ) : pkgList.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border-2 border-dashed border-border bg-muted/30"
              data-ocid="packages.empty_state"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Layers className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-display font-semibold text-foreground mb-2">
                No packages yet
              </h3>
              <p className="text-sm text-muted-foreground max-w-xs mb-6">
                Create packages to bundle services with included limits. Extra
                charges are auto-calculated when clients exceed limits.
              </p>
              <Button
                type="button"
                className="bg-primary text-primary-foreground"
                onClick={() => setPkgAddOpen(true)}
                data-ocid="packages.empty.add_button"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Package
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {pkgList.map((pkg, idx) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  idx={idx + 1}
                  onEdit={(p) => setEditingPackage(p)}
                  onDelete={(p) => setPkgDeleteTarget(p)}
                />
              ))}
            </div>
          ))}
      </div>

      {/* ─── Service Modals ──────────────────────────────────────────────────── */}
      <ServiceModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={() =>
          queryClient.invalidateQueries({ queryKey: ["services"] })
        }
      />
      {editingService && (
        <ServiceModal
          open={!!editingService}
          onClose={() => setEditingService(undefined)}
          editing={editingService}
          onSaved={() =>
            queryClient.invalidateQueries({ queryKey: ["services"] })
          }
        />
      )}
      <DeleteConfirm
        open={!!deleteTarget}
        itemName={deleteTarget?.name ?? ""}
        itemType="Service"
        onConfirm={() =>
          deleteTarget && deleteSvcMutation.mutate(deleteTarget.id)
        }
        onCancel={() => setDeleteTarget(undefined)}
        isDeleting={deleteSvcMutation.isPending}
      />
      <SeedConfirm
        open={seedOpen}
        onConfirm={() => seedMutation.mutate()}
        onCancel={() => setSeedOpen(false)}
        isLoading={seedMutation.isPending}
      />

      {/* ─── Package Modals ──────────────────────────────────────────────────── */}
      <PackageModal
        open={pkgAddOpen}
        onClose={() => setPkgAddOpen(false)}
        onSaved={() =>
          queryClient.invalidateQueries({ queryKey: ["packages"] })
        }
      />
      {editingPackage && (
        <PackageModal
          open={!!editingPackage}
          onClose={() => setEditingPackage(undefined)}
          editing={editingPackage}
          onSaved={() =>
            queryClient.invalidateQueries({ queryKey: ["packages"] })
          }
        />
      )}
      <DeleteConfirm
        open={!!pkgDeleteTarget}
        itemName={pkgDeleteTarget?.name ?? ""}
        itemType="Package"
        onConfirm={() =>
          pkgDeleteTarget && deletePkgMutation.mutate(pkgDeleteTarget.id)
        }
        onCancel={() => setPkgDeleteTarget(undefined)}
        isDeleting={deletePkgMutation.isPending}
      />
    </AppLayout>
  );
}
