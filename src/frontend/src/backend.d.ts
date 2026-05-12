import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UpdatePaymentRequest {
    method: string;
    date: string;
    invoiceId: Id;
    notes: string;
    paymentId: string;
    amount: number;
}
export interface UpdateExpenseRequest {
    id: Id;
    title: string;
    clientId: string;
    date: string;
    invoiceId: string;
    notes: string;
    category: string;
    amount: number;
}
export type Timestamp = bigint;
export type Result_2 = {
    __kind__: "ok";
    ok: Service;
} | {
    __kind__: "err";
    err: string;
};
export interface PaymentRecord {
    id: Id;
    method: string;
    date: string;
    updatedAt?: Timestamp;
    updatedBy?: string;
    notes: string;
    amount: number;
}
export interface CreatePackageRequest {
    name: string;
    description: string;
    basePrice: number;
    services: Array<PackageService>;
}
export interface Equipment {
    lens: boolean;
    tripod: boolean;
    camera: boolean;
    battery: boolean;
    drone: boolean;
    lights: boolean;
    gimbal: boolean;
}
export interface CreateInvoiceRequest {
    eventStartDate: string;
    packageName?: string;
    terms: string;
    clientId: string;
    venueAddress: string;
    clientName: string;
    advanceReceived: number;
    city: string;
    alternatePhone: string;
    gstEnabled: boolean;
    whatsapp: string;
    dealAmount: number;
    teamMemberIds: Array<string>;
    address: string;
    notes: string;
    clientPhoto: string;
    customPrograms: Array<CustomProgram>;
    discount: number;
    eventEndDate: string;
    weddingPrograms: Array<WeddingProgram>;
    venueName: string;
    packageExtraCharges: Array<PackageExtraCharge>;
    services: Array<InvoiceService>;
    packageId?: string;
    eventType: string;
}
export type Result_5 = {
    __kind__: "ok";
    ok: Expense;
} | {
    __kind__: "err";
    err: string;
};
export interface WeddingProgram {
    destination: string;
    isChecked: boolean;
    date: string;
    time: string;
    enabled: boolean;
    notes: string;
    programType: string;
    startPoint: string;
}
export interface UpdateInvoiceRequest {
    id: Id;
    eventStartDate: string;
    packageName?: string;
    status: string;
    terms: string;
    clientId: string;
    venueAddress: string;
    clientName: string;
    deliveryStage: string;
    advanceReceived: number;
    city: string;
    deliveryNotes: string;
    alternatePhone: string;
    gstEnabled: boolean;
    whatsapp: string;
    deliveryEditorId: string;
    dealAmount: number;
    teamMemberIds: Array<string>;
    address: string;
    notes: string;
    clientPhoto: string;
    customPrograms: Array<CustomProgram>;
    discount: number;
    eventEndDate: string;
    weddingPrograms: Array<WeddingProgram>;
    deliveryDueDate: string;
    venueName: string;
    packageExtraCharges: Array<PackageExtraCharge>;
    services: Array<InvoiceService>;
    packageId?: string;
    eventType: string;
}
export type Result_1 = {
    __kind__: "ok";
    ok: TeamAssignment;
} | {
    __kind__: "err";
    err: string;
};
export interface CreateClientRequest {
    venueAddress: string;
    city: string;
    name: string;
    whatsapp: string;
    photoUrl: string;
    email: string;
    address: string;
    notes: string;
    mobile: string;
    venueName: string;
}
export type Result_4 = {
    __kind__: "ok";
    ok: Package;
} | {
    __kind__: "err";
    err: string;
};
export interface UpdateServiceRequest {
    id: Id;
    pricingType: string;
    name: string;
    description: string;
    isActive: boolean;
    category: string;
    basePrice: number;
}
export interface Installment {
    id: string;
    status: string;
    title: string;
    paid: boolean;
    dueDate: string;
    linkedPaymentId?: string;
    amount: number;
}
export interface DeliveryHistoryEntry {
    completedAt: Timestamp;
    changedBy: string;
    stage: string;
    notes: string;
    assignedEditor: string;
}
export interface AddPaymentRequest {
    invoiceId: Id;
    payment: PaymentRecord;
}
export interface UpdateClientRequest {
    id: Id;
    venueAddress: string;
    city: string;
    name: string;
    whatsapp: string;
    photoUrl: string;
    email: string;
    address: string;
    notes: string;
    mobile: string;
    venueName: string;
}
export interface PackageExtraCharge {
    serviceName: string;
    extraRate: bigint;
    extraTotal: bigint;
    expectedQuantity: bigint;
    actualQuantity: bigint;
}
export interface UpdatePackageRequest {
    id: Id;
    name: string;
    description: string;
    basePrice: number;
    services: Array<PackageService>;
}
export type Result_7 = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: string;
};
export interface CreateExpenseRequest {
    title: string;
    clientId: string;
    date: string;
    invoiceId: string;
    notes: string;
    category: string;
    amount: number;
}
export interface Client {
    id: Id;
    venueAddress: string;
    city: string;
    name: string;
    createdAt: Timestamp;
    whatsapp: string;
    photoUrl: string;
    email: string;
    updatedAt: Timestamp;
    address: string;
    notes: string;
    mobile: string;
    venueName: string;
}
export interface CreateServiceRequest {
    pricingType: string;
    name: string;
    description: string;
    isActive: boolean;
    category: string;
    basePrice: number;
}
export interface StudioProfile {
    ownerName: string;
    gstNumber: string;
    email: string;
    studioName: string;
    logoUrl: string;
    invoicePrefix: string;
    signatureUrl: string;
    address: string;
    upiId: string;
    mobile: string;
    gstPercentage: number;
    invoiceStartNumber: bigint;
}
export interface GenerateInstallmentsRequest {
    eventStartDate: string;
    invoiceId: Id;
}
export type Result_6 = {
    __kind__: "ok";
    ok: Client;
} | {
    __kind__: "err";
    err: string;
};
export interface PackageService {
    serviceName: string;
    pricingType: string;
    extraChargeRate: bigint;
    isLimited: boolean;
    includedQuantity: bigint;
}
export interface CustomTemplate {
    id: string;
    name: string;
    createdAt: Timestamp;
    description: string;
    isDefault: boolean;
    notes: string;
    category: string;
}
export interface Service {
    id: Id;
    pricingType: string;
    name: string;
    description: string;
    isActive: boolean;
    category: string;
    basePrice: number;
}
export interface CreateTemplateRequest {
    name: string;
    notes: string;
    category: string;
}
export interface Package {
    id: Id;
    name: string;
    createdAt: Timestamp;
    description: string;
    updatedAt: Timestamp;
    basePrice: number;
    services: Array<PackageService>;
}
export type Result_9 = {
    __kind__: "ok";
    ok: Array<PackageExtraCharge>;
} | {
    __kind__: "err";
    err: string;
};
export interface Invoice {
    id: Id;
    eventStartDate: string;
    packageName?: string;
    status: string;
    terms: string;
    clientId: string;
    paymentHistory: Array<PaymentRecord>;
    venueAddress: string;
    clientName: string;
    deliveryStage: string;
    advanceReceived: number;
    city: string;
    createdAt: Timestamp;
    deliveryNotes: string;
    alternatePhone: string;
    gstEnabled: boolean;
    whatsapp: string;
    updatedAt: Timestamp;
    invoiceNumber: string;
    deliveryEditorId: string;
    dealAmount: number;
    teamMemberIds: Array<string>;
    address: string;
    notes: string;
    clientPhoto: string;
    customPrograms: Array<CustomProgram>;
    discount: number;
    eventEndDate: string;
    weddingPrograms: Array<WeddingProgram>;
    installments: Array<Installment>;
    deliveryDueDate: string;
    venueName: string;
    deliveryHistory: Array<DeliveryHistoryEntry>;
    packageExtraCharges: Array<PackageExtraCharge>;
    services: Array<InvoiceService>;
    packageId?: string;
    eventType: string;
}
export interface UpdateTeamAssignmentRequest {
    id: Id;
    startTime: string;
    memberId: string;
    clientId: string;
    endTime: string;
    clientName: string;
    date: string;
    invoiceId: string;
    memberName: string;
    notes: string;
    programName: string;
    location: string;
    eventType: string;
}
export interface Expense {
    id: Id;
    title: string;
    clientId: string;
    date: string;
    createdAt: Timestamp;
    invoiceId: string;
    notes: string;
    category: string;
    amount: number;
}
export interface InvoiceService {
    serviceName: string;
    total: number;
    pricingType: string;
    rate: number;
    notes: string;
    quantity: number;
    category: string;
    serviceId: string;
}
export interface DashboardStats {
    pendingPayments: number;
    monthlyProfit: number;
    recentInvoices: Array<InvoiceSummary>;
    totalRevenue: number;
    pendingDeliveries: bigint;
    upcomingShoots: bigint;
    teamAvailableCount: bigint;
}
export interface TeamAssignment {
    id: Id;
    startTime: string;
    memberId: string;
    clientId: string;
    endTime: string;
    clientName: string;
    date: string;
    createdAt: Timestamp;
    invoiceId: string;
    updatedAt: Timestamp;
    memberName: string;
    notes: string;
    programName: string;
    location: string;
    eventType: string;
}
export type Result = {
    __kind__: "ok";
    ok: TeamMember;
} | {
    __kind__: "err";
    err: string;
};
export type Result_3 = {
    __kind__: "ok";
    ok: Invoice;
} | {
    __kind__: "err";
    err: string;
};
export interface CreateTeamMemberRequest {
    dayRateWithCamera: number;
    equipment: Equipment;
    name: string;
    role: string;
    photoUrl: string;
    email: string;
    equipmentDetails: string;
    availability: string;
    notes: string;
    cameraName: string;
    mobile: string;
    skills: Array<string>;
    dayRateWithoutCamera: number;
}
export interface Notification {
    id: Id;
    title: string;
    clientId: string;
    notificationType: string;
    createdAt: Timestamp;
    invoiceId: string;
    isRead: boolean;
    message: string;
}
export type Result_8 = {
    __kind__: "ok";
    ok: CustomTemplate;
} | {
    __kind__: "err";
    err: string;
};
export type Id = string;
export interface TeamMember {
    id: Id;
    dayRateWithCamera: number;
    equipment: Equipment;
    name: string;
    createdAt: Timestamp;
    role: string;
    photoUrl: string;
    email: string;
    equipmentDetails: string;
    availability: string;
    updatedAt: Timestamp;
    notes: string;
    cameraName: string;
    mobile: string;
    skills: Array<string>;
    dayRateWithoutCamera: number;
}
export interface UpdateDeliveryStageRequest {
    changedBy: string;
    dueDate: string;
    invoiceId: Id;
    stage: string;
    notes: string;
    editorId: string;
}
export interface DeletePaymentRequest {
    invoiceId: Id;
    paymentId: string;
}
export interface CustomProgram {
    date: string;
    name: string;
    time: string;
    notes: string;
}
export interface CreateTeamAssignmentRequest {
    startTime: string;
    memberId: string;
    clientId: string;
    endTime: string;
    clientName: string;
    date: string;
    invoiceId: string;
    memberName: string;
    notes: string;
    programName: string;
    location: string;
    eventType: string;
}
export interface UpdateTeamMemberRequest {
    id: Id;
    dayRateWithCamera: number;
    equipment: Equipment;
    name: string;
    role: string;
    photoUrl: string;
    email: string;
    equipmentDetails: string;
    availability: string;
    notes: string;
    cameraName: string;
    mobile: string;
    skills: Array<string>;
    dayRateWithoutCamera: number;
}
export interface InvoiceSummary {
    id: Id;
    status: string;
    clientName: string;
    deliveryStage: string;
    createdAt: Timestamp;
    invoiceNumber: string;
    dealAmount: number;
    balanceDue: number;
    eventType: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addPayment(req: AddPaymentRequest): Promise<Result_3>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    computePackageExtraCharges(packageId: string, actualQuantities: Array<[string, bigint]>): Promise<Result_9>;
    createClient(req: CreateClientRequest): Promise<Result_6>;
    createExpense(req: CreateExpenseRequest): Promise<Result_5>;
    createInvoice(req: CreateInvoiceRequest): Promise<Result_3>;
    createPackage(req: CreatePackageRequest): Promise<Result_4>;
    createService(req: CreateServiceRequest): Promise<Result_2>;
    createTeamAssignment(req: CreateTeamAssignmentRequest): Promise<Result_1>;
    createTeamMember(req: CreateTeamMemberRequest): Promise<Result>;
    createTemplate(req: CreateTemplateRequest): Promise<Result_8>;
    deleteClient(id: string): Promise<Result_7>;
    deleteExpense(id: string): Promise<Result_7>;
    deleteInvoice(id: string): Promise<Result_7>;
    deletePackage(id: string): Promise<Result_7>;
    deletePayment(req: DeletePaymentRequest): Promise<Result_3>;
    deleteService(id: string): Promise<Result_7>;
    deleteTeamAssignment(id: string): Promise<Result_7>;
    deleteTeamMember(id: string): Promise<Result_7>;
    deleteTemplate(id: string): Promise<Result_7>;
    generateInstallments(req: GenerateInstallmentsRequest): Promise<Result_3>;
    generateNotifications(): Promise<bigint>;
    getAllClients(): Promise<Array<Client>>;
    getAllExpenses(): Promise<Array<Expense>>;
    getAllInvoices(): Promise<Array<Invoice>>;
    getAllPackages(): Promise<Array<Package>>;
    getAllServices(): Promise<Array<Service>>;
    getAllTeamAssignments(): Promise<Array<TeamAssignment>>;
    getAllTeamMembers(): Promise<Array<TeamMember>>;
    getAllTemplates(): Promise<Array<CustomTemplate>>;
    getCallerUserRole(): Promise<UserRole>;
    getClient(id: string): Promise<Client | null>;
    getDashboardStats(): Promise<DashboardStats>;
    getExpense(id: string): Promise<Expense | null>;
    getExpensesByClient(clientId: string): Promise<Array<Expense>>;
    getInvoice(id: string): Promise<Invoice | null>;
    getInvoicesByClient(clientId: string): Promise<Array<Invoice>>;
    getNextInvoiceNumber(): Promise<string>;
    getNotifications(): Promise<Array<Notification>>;
    getPackage(id: string): Promise<Package | null>;
    getService(id: string): Promise<Service | null>;
    getStudioProfile(): Promise<StudioProfile | null>;
    getTeamAssignment(id: string): Promise<TeamAssignment | null>;
    getTeamAssignmentsByDate(date: string): Promise<Array<TeamAssignment>>;
    getTeamAssignmentsByInvoice(invoiceId: string): Promise<Array<TeamAssignment>>;
    getTeamAssignmentsByMember(memberId: string): Promise<Array<TeamAssignment>>;
    getTeamMember(id: string): Promise<TeamMember | null>;
    isCallerAdmin(): Promise<boolean>;
    markNotificationRead(id: string): Promise<Result_7>;
    saveStudioProfile(profile: StudioProfile): Promise<Result_7>;
    seedDefaultServices(): Promise<Result_7>;
    updateClient(req: UpdateClientRequest): Promise<Result_6>;
    updateDeliveryStage(req: UpdateDeliveryStageRequest): Promise<Result_3>;
    updateExpense(req: UpdateExpenseRequest): Promise<Result_5>;
    updateInvoice(req: UpdateInvoiceRequest): Promise<Result_3>;
    updatePackage(req: UpdatePackageRequest): Promise<Result_4>;
    updatePayment(req: UpdatePaymentRequest): Promise<Result_3>;
    updateService(req: UpdateServiceRequest): Promise<Result_2>;
    updateTeamAssignment(req: UpdateTeamAssignmentRequest): Promise<Result_1>;
    updateTeamMember(req: UpdateTeamMemberRequest): Promise<Result>;
}
