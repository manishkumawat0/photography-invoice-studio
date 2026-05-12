import { createActor } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import type {
  AddPaymentRequest,
  Client,
  CreateClientRequest,
  CreateExpenseRequest,
  CreateInvoiceRequest,
  CreatePackageRequest,
  CreateServiceRequest,
  CreateTeamAssignmentRequest,
  CreateTeamMemberRequest,
  CreateTemplateRequest,
  CustomTemplate,
  DashboardStats,
  DeletePaymentRequest,
  DeliveryHistoryEntry,
  Expense,
  GenerateInstallmentsRequest,
  Installment,
  Invoice,
  Notification,
  Package,
  PackageExtraCharge,
  Result,
  Result_1,
  Result_2,
  Result_3,
  Result_4,
  Result_5,
  Result_6,
  Result_7,
  Result_8,
  Result_9,
  Service,
  StudioProfile,
  TeamAssignment,
  TeamMember,
  UpdateClientRequest,
  UpdateDeliveryStageRequest,
  UpdateExpenseRequest,
  UpdateInvoiceRequest,
  UpdatePackageRequest,
  UpdatePaymentRequest,
  UpdateServiceRequest,
  UpdateTeamAssignmentRequest,
  UpdateTeamMemberRequest,
} from "@/backend";

export type {
  Client,
  CreatePackageRequest,
  CreateTeamAssignmentRequest,
  CreateTemplateRequest,
  CustomTemplate,
  DeliveryHistoryEntry,
  DeletePaymentRequest,
  Expense,
  GenerateInstallmentsRequest,
  Installment,
  Invoice,
  Notification,
  Package,
  PackageExtraCharge,
  Result,
  Result_1,
  Result_2,
  Result_3,
  Result_4,
  Result_5,
  Result_6,
  Result_7,
  Result_8,
  Result_9,
  Service,
  StudioProfile,
  TeamAssignment,
  TeamMember,
  DashboardStats,
  UpdatePackageRequest,
  UpdatePaymentRequest,
  UpdateTeamAssignmentRequest,
};

/**
 * useBackend — returns the typed actor wrapped in convenience namespaces.
 * Call inside React components / hooks only.
 */
export function useBackend() {
  const { actor, isFetching } = useActor(createActor);
  return { actor, isFetching };
}

// --- Helpers for extracting ok/err from Result variants ---
export function getOk<T>(result: { __kind__: "ok"; ok: T } | { __kind__: "err"; err: string }): T {
  if (result.__kind__ === "err") throw new Error(result.err);
  return result.ok;
}

export function isOk(result: { __kind__: string }): boolean {
  return result.__kind__ === "ok";
}

// --- Typed actor helpers (called with the actor from useBackend) ---
export const backendApi = {
  studioProfile: {
    get: async (actor: { getStudioProfile(): Promise<StudioProfile | null> }) =>
      actor.getStudioProfile(),
    save: async (
      actor: { saveStudioProfile(p: StudioProfile): Promise<Result_7> },
      profile: StudioProfile,
    ) => getOk(await actor.saveStudioProfile(profile)),
  },
  clients: {
    getAll: async (actor: { getAllClients(): Promise<Client[]> }) =>
      actor.getAllClients(),
    get: async (actor: { getClient(id: string): Promise<Client | null> }, id: string) =>
      actor.getClient(id),
    create: async (
      actor: { createClient(r: CreateClientRequest): Promise<Result_6> },
      req: CreateClientRequest,
    ) => getOk(await actor.createClient(req)),
    update: async (
      actor: { updateClient(r: UpdateClientRequest): Promise<Result_6> },
      req: UpdateClientRequest,
    ) => getOk(await actor.updateClient(req)),
    delete: async (
      actor: { deleteClient(id: string): Promise<Result_7> },
      id: string,
    ) => getOk(await actor.deleteClient(id)),
  },
  services: {
    getAll: async (actor: { getAllServices(): Promise<Service[]> }) => actor.getAllServices(),
    get: async (actor: { getService(id: string): Promise<Service | null> }, id: string) =>
      actor.getService(id),
    create: async (
      actor: { createService(r: CreateServiceRequest): Promise<Result_2> },
      req: CreateServiceRequest,
    ) => getOk(await actor.createService(req)),
    update: async (
      actor: { updateService(r: UpdateServiceRequest): Promise<Result_2> },
      req: UpdateServiceRequest,
    ) => getOk(await actor.updateService(req)),
    delete: async (
      actor: { deleteService(id: string): Promise<Result_7> },
      id: string,
    ) => getOk(await actor.deleteService(id)),
    seedDefaults: async (actor: { seedDefaultServices(): Promise<Result_7> }) =>
      getOk(await actor.seedDefaultServices()),
  },
  invoices: {
    getAll: async (actor: { getAllInvoices(): Promise<Invoice[]> }) =>
      actor.getAllInvoices(),
    get: async (actor: { getInvoice(id: string): Promise<Invoice | null> }, id: string) =>
      actor.getInvoice(id),
    getByClient: async (
      actor: { getInvoicesByClient(clientId: string): Promise<Invoice[]> },
      clientId: string,
    ) => actor.getInvoicesByClient(clientId),
    create: async (
      actor: { createInvoice(r: CreateInvoiceRequest): Promise<Result_3> },
      req: CreateInvoiceRequest,
    ) => getOk(await actor.createInvoice(req)),
    update: async (
      actor: { updateInvoice(r: UpdateInvoiceRequest): Promise<Result_3> },
      req: UpdateInvoiceRequest,
    ) => getOk(await actor.updateInvoice(req)),
    delete: async (
      actor: { deleteInvoice(id: string): Promise<Result_7> },
      id: string,
    ) => getOk(await actor.deleteInvoice(id)),
    addPayment: async (
      actor: { addPayment(r: AddPaymentRequest): Promise<Result_3> },
      req: AddPaymentRequest,
    ) => getOk(await actor.addPayment(req)),
    updatePayment: async (
      actor: { updatePayment(r: UpdatePaymentRequest): Promise<Result_3> },
      req: UpdatePaymentRequest,
    ) => getOk(await actor.updatePayment(req)),
    deletePayment: async (
      actor: { deletePayment(r: DeletePaymentRequest): Promise<Result_3> },
      req: DeletePaymentRequest,
    ) => getOk(await actor.deletePayment(req)),
    generateInstallments: async (
      actor: { generateInstallments(r: GenerateInstallmentsRequest): Promise<Result_3> },
      req: GenerateInstallmentsRequest,
    ) => getOk(await actor.generateInstallments(req)),
    updateDeliveryStage: async (
      actor: { updateDeliveryStage(r: UpdateDeliveryStageRequest): Promise<Result_3> },
      req: UpdateDeliveryStageRequest,
    ) => getOk(await actor.updateDeliveryStage(req)),
    getNextNumber: async (actor: { getNextInvoiceNumber(): Promise<string> }) =>
      actor.getNextInvoiceNumber(),
  },
  templates: {
    getAll: async (actor: { getAllTemplates(): Promise<CustomTemplate[]> }) =>
      actor.getAllTemplates(),
    create: async (
      actor: { createTemplate(r: CreateTemplateRequest): Promise<Result_8> },
      req: CreateTemplateRequest,
    ) => getOk(await actor.createTemplate(req)),
    delete: async (
      actor: { deleteTemplate(id: string): Promise<Result_7> },
      id: string,
    ) => getOk(await actor.deleteTemplate(id)),
  },
  team: {
    getAll: async (actor: { getAllTeamMembers(): Promise<TeamMember[]> }) =>
      actor.getAllTeamMembers(),
    get: async (
      actor: { getTeamMember(id: string): Promise<TeamMember | null> },
      id: string,
    ) => actor.getTeamMember(id),
    create: async (
      actor: { createTeamMember(r: CreateTeamMemberRequest): Promise<Result> },
      req: CreateTeamMemberRequest,
    ) => getOk(await actor.createTeamMember(req)),
    update: async (
      actor: { updateTeamMember(r: UpdateTeamMemberRequest): Promise<Result> },
      req: UpdateTeamMemberRequest,
    ) => getOk(await actor.updateTeamMember(req)),
    delete: async (
      actor: { deleteTeamMember(id: string): Promise<Result_7> },
      id: string,
    ) => getOk(await actor.deleteTeamMember(id)),
  },
  teamAssignments: {
    getAll: async (actor: { getAllTeamAssignments(): Promise<TeamAssignment[]> }) =>
      actor.getAllTeamAssignments(),
    getByMember: async (
      actor: { getTeamAssignmentsByMember(memberId: string): Promise<TeamAssignment[]> },
      memberId: string,
    ) => actor.getTeamAssignmentsByMember(memberId),
    getByDate: async (
      actor: { getTeamAssignmentsByDate(date: string): Promise<TeamAssignment[]> },
      date: string,
    ) => actor.getTeamAssignmentsByDate(date),
    getByInvoice: async (
      actor: { getTeamAssignmentsByInvoice(invoiceId: string): Promise<TeamAssignment[]> },
      invoiceId: string,
    ) => actor.getTeamAssignmentsByInvoice(invoiceId),
    create: async (
      actor: { createTeamAssignment(r: CreateTeamAssignmentRequest): Promise<Result_1> },
      req: CreateTeamAssignmentRequest,
    ) => getOk(await actor.createTeamAssignment(req)),
    update: async (
      actor: { updateTeamAssignment(r: UpdateTeamAssignmentRequest): Promise<Result_1> },
      req: UpdateTeamAssignmentRequest,
    ) => getOk(await actor.updateTeamAssignment(req)),
    delete: async (
      actor: { deleteTeamAssignment(id: string): Promise<Result_7> },
      id: string,
    ) => getOk(await actor.deleteTeamAssignment(id)),
  },
  expenses: {
    getAll: async (actor: { getAllExpenses(): Promise<Expense[]> }) =>
      actor.getAllExpenses(),
    get: async (actor: { getExpense(id: string): Promise<Expense | null> }, id: string) =>
      actor.getExpense(id),
    getByClient: async (
      actor: { getExpensesByClient(clientId: string): Promise<Expense[]> },
      clientId: string,
    ) => actor.getExpensesByClient(clientId),
    create: async (
      actor: { createExpense(r: CreateExpenseRequest): Promise<Result_5> },
      req: CreateExpenseRequest,
    ) => getOk(await actor.createExpense(req)),
    update: async (
      actor: { updateExpense(r: UpdateExpenseRequest): Promise<Result_5> },
      req: UpdateExpenseRequest,
    ) => getOk(await actor.updateExpense(req)),
    delete: async (
      actor: { deleteExpense(id: string): Promise<Result_7> },
      id: string,
    ) => getOk(await actor.deleteExpense(id)),
  },
  notifications: {
    getAll: async (actor: { getNotifications(): Promise<Notification[]> }) =>
      actor.getNotifications(),
    markRead: async (
      actor: { markNotificationRead(id: string): Promise<Result_7> },
      id: string,
    ) => getOk(await actor.markNotificationRead(id)),
    generate: async (actor: { generateNotifications(): Promise<bigint> }) =>
      actor.generateNotifications(),
  },
  dashboard: {
    getStats: async (actor: { getDashboardStats(): Promise<DashboardStats> }) =>
      actor.getDashboardStats(),
  },
  packages: {
    getAll: async (actor: { getAllPackages(): Promise<Package[]> }) =>
      actor.getAllPackages(),
    get: async (
      actor: { getPackage(id: string): Promise<Package | null> },
      id: string,
    ) => actor.getPackage(id),
    create: async (
      actor: { createPackage(r: CreatePackageRequest): Promise<Result_4> },
      req: CreatePackageRequest,
    ) => getOk(await actor.createPackage(req)),
    update: async (
      actor: { updatePackage(r: UpdatePackageRequest): Promise<Result_4> },
      req: UpdatePackageRequest,
    ) => getOk(await actor.updatePackage(req)),
    delete: async (
      actor: { deletePackage(id: string): Promise<Result_7> },
      id: string,
    ) => getOk(await actor.deletePackage(id)),
    computeExtraCharges: async (
      actor: { computePackageExtraCharges(packageId: string, quantities: Array<[string, bigint]>): Promise<Result_9> },
      packageId: string,
      quantities: Array<[string, bigint]>,
    ) => getOk(await actor.computePackageExtraCharges(packageId, quantities)),
  },
};
