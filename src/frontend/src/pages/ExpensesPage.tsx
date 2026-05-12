import AppLayout from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { formatCurrency, formatDate } from "@/lib/utils";
import type {
  Client,
  CreateExpenseRequest,
  Expense,
  Invoice,
  UpdateExpenseRequest,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Download,
  Edit2,
  PlusCircle,
  Receipt,
  Trash2,
  TrendingDown,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { toast } from "sonner";

// ─── Constants ──────────────────────────────────────────────────────────────

const EXPENSE_CATEGORIES = [
  { value: "petrol", label: "Petrol", color: "#f97316" },
  { value: "food", label: "Food", color: "#22c55e" },
  { value: "hotel", label: "Hotel", color: "#3b82f6" },
  { value: "salary", label: "Salary", color: "#8b5cf6" },
  { value: "printing", label: "Printing", color: "#ec4899" },
  { value: "equipment", label: "Equipment", color: "#f59e0b" },
  { value: "rent", label: "Rent", color: "#14b8a6" },
  { value: "travel", label: "Travel", color: "#06b6d4" },
  { value: "misc", label: "Misc", color: "#94a3b8" },
] as const;

type CategoryValue = (typeof EXPENSE_CATEGORIES)[number]["value"];

const CATEGORY_BADGE: Record<CategoryValue, string> = {
  petrol: "bg-orange-100 text-orange-700 border-orange-200",
  food: "bg-green-100 text-green-700 border-green-200",
  hotel: "bg-blue-100 text-blue-700 border-blue-200",
  salary: "bg-purple-100 text-purple-700 border-purple-200",
  printing: "bg-pink-100 text-pink-700 border-pink-200",
  equipment: "bg-yellow-100 text-yellow-700 border-yellow-200",
  rent: "bg-teal-100 text-teal-700 border-teal-200",
  travel: "bg-cyan-100 text-cyan-700 border-cyan-200",
  misc: "bg-muted text-muted-foreground border-border",
};

function getCategoryColor(cat: string): string {
  return EXPENSE_CATEGORIES.find((c) => c.value === cat)?.color ?? "#94a3b8";
}

function getCategoryLabel(cat: string): string {
  return EXPENSE_CATEGORIES.find((c) => c.value === cat)?.label ?? cat;
}

const MONTHS = [
  { value: 0, label: "January" },
  { value: 1, label: "February" },
  { value: 2, label: "March" },
  { value: 3, label: "April" },
  { value: 4, label: "May" },
  { value: 5, label: "June" },
  { value: 6, label: "July" },
  { value: 7, label: "August" },
  { value: 8, label: "September" },
  { value: 9, label: "October" },
  { value: 10, label: "November" },
  { value: 11, label: "December" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - i);

// ─── Expense Form ─────────────────────────────────────────────────────────────

interface ExpenseFormValues {
  title: string;
  amount: number;
  date: string;
  category: string;
  clientId: string;
  invoiceId: string;
  notes: string;
}

function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

function defaultValues(): ExpenseFormValues {
  return {
    title: "",
    amount: 0,
    date: todayISO(),
    category: "misc",
    clientId: "",
    invoiceId: "",
    notes: "",
  };
}

interface ExpenseModalProps {
  open: boolean;
  onClose: () => void;
  editing?: Expense;
  clients: Client[];
  invoices: Invoice[];
  onSaved: () => void;
}

function ExpenseModal({
  open,
  onClose,
  editing,
  clients,
  invoices,
  onSaved,
}: ExpenseModalProps) {
  const { actor } = useBackend();
  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormValues>({
    defaultValues: editing
      ? {
          title: editing.title,
          amount: editing.amount,
          date: editing.date,
          category: editing.category,
          clientId: editing.clientId ?? "",
          invoiceId: editing.invoiceId ?? "",
          notes: editing.notes ?? "",
        }
      : defaultValues(),
  });

  const selectedClientId = watch("clientId");

  // Filter invoices by selected client
  const filteredInvoices = useMemo(
    () =>
      selectedClientId
        ? invoices.filter((inv) => inv.clientId === selectedClientId)
        : invoices,
    [invoices, selectedClientId],
  );

  async function onSubmit(data: ExpenseFormValues) {
    if (!actor) return;
    try {
      if (editing) {
        const req: UpdateExpenseRequest = {
          id: editing.id,
          title: data.title,
          amount: data.amount,
          date: data.date,
          category: data.category,
          clientId: data.clientId,
          invoiceId: data.invoiceId,
          notes: data.notes,
        };
        await backendApi.expenses.update(actor, req);
        toast.success("Expense updated");
      } else {
        const req: CreateExpenseRequest = {
          title: data.title,
          amount: data.amount,
          date: data.date,
          category: data.category,
          clientId: data.clientId,
          invoiceId: data.invoiceId,
          notes: data.notes,
        };
        await backendApi.expenses.create(actor, req);
        toast.success("Expense added");
      }
      onSaved();
      onClose();
      reset(defaultValues());
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save expense",
      );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) {
          onClose();
          reset(defaultValues());
        }
      }}
    >
      <DialogContent className="max-w-lg" data-ocid="expenses.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">
            {editing ? "Edit Expense" : "Add Expense"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Title + Amount row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <Label htmlFor="exp-title">Title *</Label>
              <Input
                id="exp-title"
                placeholder="e.g. Petrol for wedding"
                data-ocid="expenses.title.input"
                {...register("title", { required: "Title is required" })}
              />
              {errors.title && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="expenses.title.field_error"
                >
                  {errors.title.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <Label htmlFor="exp-amount">Amount (₹) *</Label>
              <Input
                id="exp-amount"
                type="number"
                min={0}
                step={1}
                placeholder="0"
                data-ocid="expenses.amount.input"
                {...register("amount", {
                  required: "Amount is required",
                  valueAsNumber: true,
                  min: { value: 1, message: "Must be > 0" },
                })}
              />
              {errors.amount && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="expenses.amount.field_error"
                >
                  {errors.amount.message}
                </p>
              )}
            </div>
          </div>

          {/* Date + Category row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="exp-date">Date *</Label>
              <Input
                id="exp-date"
                type="date"
                data-ocid="expenses.date.input"
                {...register("date", { required: "Date is required" })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger data-ocid="expenses.category.select">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPENSE_CATEGORIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {/* Client */}
          <div className="space-y-1.5">
            <Label>Client (optional)</Label>
            <Controller
              name="clientId"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger data-ocid="expenses.client.select">
                    <SelectValue placeholder="Select client…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">— None —</SelectItem>
                    {clients.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Invoice */}
          <div className="space-y-1.5">
            <Label>Invoice (optional)</Label>
            <Controller
              name="invoiceId"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger data-ocid="expenses.invoice.select">
                    <SelectValue placeholder="Select invoice…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">— None —</SelectItem>
                    {filteredInvoices.map((inv) => (
                      <SelectItem key={inv.id} value={inv.id}>
                        {inv.invoiceNumber} — {inv.clientName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="exp-notes">Notes</Label>
            <Textarea
              id="exp-notes"
              placeholder="Additional notes…"
              rows={2}
              data-ocid="expenses.notes.textarea"
              {...register("notes")}
            />
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="expenses.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary text-primary-foreground"
              data-ocid="expenses.submit_button"
            >
              {isSubmitting ? "Saving…" : editing ? "Update" : "Add Expense"}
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
  title: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}

function DeleteConfirm({
  open,
  title,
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
      <DialogContent className="max-w-sm" data-ocid="expenses.delete.dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Delete Expense
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Delete <span className="font-semibold text-foreground">{title}</span>?{" "}
          This cannot be undone.
        </p>
        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            data-ocid="expenses.delete.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={onConfirm}
            data-ocid="expenses.delete.confirm_button"
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── CSV Export ───────────────────────────────────────────────────────────────

function exportCSV(
  expenses: Expense[],
  clients: Client[],
  invoices: Invoice[],
) {
  const clientMap = new Map(clients.map((c) => [c.id, c.name]));
  const invoiceMap = new Map(
    invoices.map((inv) => [inv.id, inv.invoiceNumber]),
  );

  const header = [
    "Date",
    "Title",
    "Category",
    "Amount",
    "Client",
    "Invoice",
    "Notes",
  ];
  const rows = expenses.map((e) => [
    e.date,
    e.title,
    getCategoryLabel(e.category),
    e.amount.toString(),
    e.clientId ? (clientMap.get(e.clientId) ?? "") : "",
    e.invoiceId ? (invoiceMap.get(e.invoiceId) ?? "") : "",
    e.notes ?? "",
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `expenses-${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ExpensesPage() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [filterCategory, setFilterCategory] = useState("");

  const [addOpen, setAddOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<Expense | undefined>();

  const {
    data: allExpenses,
    isLoading: expensesLoading,
    isError: expensesError,
    refetch: refetchExpenses,
  } = useQuery<Expense[]>({
    queryKey: ["expenses"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await backendApi.expenses.getAll(actor);
      } catch (err) {
        throw new Error(
          err instanceof Error ? err.message : "Failed to load expenses",
        );
      }
    },
    enabled: !!actor,
    retry: 2,
  });

  const { data: clients } = useQuery<Client[]>({
    queryKey: ["clients"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await backendApi.clients.getAll(actor);
      } catch {
        return [];
      }
    },
    enabled: !!actor,
  });

  const { data: invoices } = useQuery<Invoice[]>({
    queryKey: ["invoices"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await backendApi.invoices.getAll(actor);
      } catch {
        return [];
      }
    },
    enabled: !!actor,
  });

  const clientList = clients ?? [];
  const invoiceList = invoices ?? [];
  const clientMap = useMemo(
    () => new Map(clientList.map((c) => [c.id, c])),
    [clientList],
  );
  const invoiceMap = useMemo(
    () => new Map(invoiceList.map((inv) => [inv.id, inv])),
    [invoiceList],
  );

  // Filter expenses by month/year + category
  const filteredExpenses = useMemo(() => {
    const list = allExpenses ?? [];
    return list.filter((e) => {
      const d = new Date(e.date);
      const monthMatch =
        d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
      const catMatch = filterCategory ? e.category === filterCategory : true;
      return monthMatch && catMatch;
    });
  }, [allExpenses, selectedMonth, selectedYear, filterCategory]);

  // Total for selected month (all categories)
  const monthTotal = useMemo(() => {
    const list = allExpenses ?? [];
    return list
      .filter((e) => {
        const d = new Date(e.date);
        return (
          d.getFullYear() === selectedYear && d.getMonth() === selectedMonth
        );
      })
      .reduce((s, e) => s + e.amount, 0);
  }, [allExpenses, selectedMonth, selectedYear]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((s, e) => s + e.amount, 0),
    [filteredExpenses],
  );

  // Category breakdown for donut chart (month only)
  const categoryBreakdown = useMemo(() => {
    const list = allExpenses ?? [];
    const monthExpenses = list.filter((e) => {
      const d = new Date(e.date);
      return d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
    });
    const map: Record<string, number> = {};
    for (const e of monthExpenses) {
      map[e.category] = (map[e.category] ?? 0) + e.amount;
    }
    return Object.entries(map)
      .map(([cat, total]) => ({
        name: getCategoryLabel(cat),
        value: total,
        color: getCategoryColor(cat),
        cat,
      }))
      .sort((a, b) => b.value - a.value);
  }, [allExpenses, selectedMonth, selectedYear]);

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return backendApi.expenses.delete(actor, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      toast.success("Expense deleted");
      setDeleteTarget(undefined);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    },
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["expenses"] });
  };

  return (
    <AppLayout>
      <div className="space-y-6" data-ocid="expenses.page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-display font-bold text-foreground">
              Expenses
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Track and manage studio expenses
            </p>
          </div>
          <Button
            type="button"
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 self-start sm:self-auto"
            onClick={() => setAddOpen(true)}
            data-ocid="expenses.add_button"
          >
            <PlusCircle className="w-4 h-4" />
            Add Expense
          </Button>
        </div>

        {/* Filters row */}
        <div
          className="flex flex-wrap items-center gap-3"
          data-ocid="expenses.filters.section"
        >
          <div className="flex items-center gap-2">
            <Select
              value={selectedMonth.toString()}
              onValueChange={(v) => setSelectedMonth(Number(v))}
            >
              <SelectTrigger className="w-36" data-ocid="expenses.month.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m) => (
                  <SelectItem key={m.value} value={m.value.toString()}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={selectedYear.toString()}
              onValueChange={(v) => setSelectedYear(Number(v))}
            >
              <SelectTrigger className="w-24" data-ocid="expenses.year.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {YEAR_OPTIONS.map((y) => (
                  <SelectItem key={y} value={y.toString()}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger
              className="w-40"
              data-ocid="expenses.category_filter.select"
            >
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Categories</SelectItem>
              {EXPENSE_CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Summary cards + chart */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Total card */}
          <Card className="border border-border shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-muted-foreground">
                  Total This Month
                </span>
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <TrendingDown className="w-4 h-4 text-primary" />
                </div>
              </div>
              <p className="text-2xl font-display font-bold text-primary">
                {formatCurrency(monthTotal)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {MONTHS[selectedMonth]?.label} {selectedYear}
              </p>
              {/* Top 3 category chips */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {categoryBreakdown.slice(0, 3).map((cat) => (
                  <span
                    key={cat.cat}
                    className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: `${cat.color}20`, color: cat.color }}
                  >
                    {cat.name}: {formatCurrency(cat.value)}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Donut chart */}
          <Card className="border border-border shadow-sm md:col-span-2">
            <CardContent className="p-5">
              <p className="text-sm font-medium text-muted-foreground mb-3">
                Category Breakdown — {MONTHS[selectedMonth]?.label}{" "}
                {selectedYear}
              </p>
              {categoryBreakdown.length === 0 ? (
                <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">
                  No expenses this month
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="w-32 h-32 flex-shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryBreakdown}
                          cx="50%"
                          cy="50%"
                          innerRadius={30}
                          outerRadius={55}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {categoryBreakdown.map((entry) => (
                            <Cell key={entry.cat} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val: number) => formatCurrency(val)}
                          contentStyle={{
                            fontSize: 12,
                            borderRadius: 8,
                            border: "1px solid var(--border)",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-1.5">
                    {categoryBreakdown.map((cat) => (
                      <div
                        key={cat.cat}
                        className="flex items-center gap-1.5 min-w-0"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ background: cat.color }}
                        />
                        <span className="text-xs text-muted-foreground truncate">
                          {cat.name}
                        </span>
                        <span className="text-xs font-semibold text-foreground ml-auto">
                          {formatCurrency(cat.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Expense table */}
        {expensesError ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border-2 border-dashed border-destructive/30 bg-destructive/5"
            data-ocid="expenses.error_state"
          >
            <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
              <AlertTriangle className="w-7 h-7 text-destructive" />
            </div>
            <h3 className="text-lg font-display font-semibold text-foreground mb-2">
              Failed to load expenses
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs mb-6">
              There was a problem fetching expense data. Please check your
              connection and try again.
            </p>
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              onClick={() => refetchExpenses()}
              data-ocid="expenses.retry_button"
            >
              Retry
            </Button>
          </div>
        ) : expensesLoading ? (
          <div className="space-y-3" data-ocid="expenses.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border-2 border-dashed border-border bg-muted/30"
            data-ocid="expenses.empty_state"
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Receipt className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-display font-semibold text-foreground mb-2">
              No expenses found
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs mb-6">
              No expenses match the selected filters. Try a different month or
              category.
            </p>
            <Button
              type="button"
              className="bg-primary text-primary-foreground"
              onClick={() => setAddOpen(true)}
              data-ocid="expenses.empty.add_button"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              Add First Expense
            </Button>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left font-semibold text-muted-foreground px-5 py-3">
                      Date
                    </th>
                    <th className="text-left font-semibold text-muted-foreground px-4 py-3">
                      Title
                    </th>
                    <th className="text-left font-semibold text-muted-foreground px-4 py-3">
                      Category
                    </th>
                    <th className="text-right font-semibold text-muted-foreground px-4 py-3">
                      Amount
                    </th>
                    <th className="text-left font-semibold text-muted-foreground px-4 py-3">
                      Client
                    </th>
                    <th className="text-left font-semibold text-muted-foreground px-4 py-3">
                      Invoice
                    </th>
                    <th className="text-right font-semibold text-muted-foreground px-5 py-3">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((exp, idx) => {
                    const client = exp.clientId
                      ? clientMap.get(exp.clientId)
                      : undefined;
                    const invoice = exp.invoiceId
                      ? invoiceMap.get(exp.invoiceId)
                      : undefined;
                    return (
                      <tr
                        key={exp.id}
                        className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                        data-ocid={`expenses.item.${idx + 1}`}
                      >
                        <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">
                          {formatDate(exp.date)}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-foreground">
                            {exp.title}
                          </p>
                          {exp.notes && (
                            <p className="text-xs text-muted-foreground line-clamp-1">
                              {exp.notes}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant="outline"
                            className={`text-xs font-medium ${
                              CATEGORY_BADGE[exp.category as CategoryValue] ??
                              CATEGORY_BADGE.misc
                            }`}
                          >
                            {getCategoryLabel(exp.category)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-primary whitespace-nowrap">
                          {formatCurrency(exp.amount)}
                        </td>
                        <td className="px-4 py-3.5 text-sm">
                          {client ? (
                            <span className="text-foreground font-medium">
                              {client.name}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-sm">
                          {invoice ? (
                            <span className="text-foreground font-medium">
                              {invoice.invoiceNumber}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              onClick={() => setEditingExpense(exp)}
                              data-ocid={`expenses.edit_button.${idx + 1}`}
                            >
                              <Edit2 className="w-4 h-4" />
                              <span className="sr-only">Edit</span>
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => setDeleteTarget(exp)}
                              data-ocid={`expenses.delete_button.${idx + 1}`}
                            >
                              <Trash2 className="w-4 h-4" />
                              <span className="sr-only">Delete</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-border">
              {filteredExpenses.map((exp, idx) => {
                const client = exp.clientId
                  ? clientMap.get(exp.clientId)
                  : undefined;
                const invoice = exp.invoiceId
                  ? invoiceMap.get(exp.invoiceId)
                  : undefined;
                return (
                  <div
                    key={exp.id}
                    className="p-4"
                    data-ocid={`expenses.item.${idx + 1}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">
                          {exp.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {formatDate(exp.date)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-primary text-sm whitespace-nowrap">
                          {formatCurrency(exp.amount)}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-primary"
                          onClick={() => setEditingExpense(exp)}
                          data-ocid={`expenses.mobile.edit_button.${idx + 1}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(exp)}
                          data-ocid={`expenses.mobile.delete_button.${idx + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          CATEGORY_BADGE[exp.category as CategoryValue] ??
                          CATEGORY_BADGE.misc
                        }`}
                      >
                        {getCategoryLabel(exp.category)}
                      </Badge>
                      {client && (
                        <span className="text-xs text-muted-foreground">
                          {client.name}
                        </span>
                      )}
                      {invoice && (
                        <span className="text-xs text-muted-foreground">
                          {invoice.invoiceNumber}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom summary bar */}
            <div className="border-t border-border px-5 py-3 bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm font-medium text-foreground">
                Showing {filteredExpenses.length} expense
                {filteredExpenses.length !== 1 ? "s" : ""} —{" "}
                <span className="text-primary font-bold">
                  {formatCurrency(filteredTotal)}
                </span>
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() =>
                  exportCSV(filteredExpenses, clientList, invoiceList)
                }
                data-ocid="expenses.export_csv_button"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <ExpenseModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        clients={clientList}
        invoices={invoiceList}
        onSaved={handleRefresh}
      />
      {editingExpense && (
        <ExpenseModal
          open={!!editingExpense}
          onClose={() => setEditingExpense(undefined)}
          editing={editingExpense}
          clients={clientList}
          invoices={invoiceList}
          onSaved={handleRefresh}
        />
      )}
      <DeleteConfirm
        open={!!deleteTarget}
        title={deleteTarget?.title ?? ""}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(undefined)}
        isDeleting={deleteMutation.isPending}
      />
    </AppLayout>
  );
}
