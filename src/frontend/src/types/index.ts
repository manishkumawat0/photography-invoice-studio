// Re-export all types from the backend
export type {
  StudioProfile,
  Client,
  Service,
  Invoice,
  InvoiceService,
  TeamMember,
  Expense,
  Notification,
  WeddingProgram,
  CustomProgram,
  PaymentRecord,
  Equipment,
  DashboardStats,
  InvoiceSummary,
  Installment,
  DeliveryHistoryEntry,
  CustomTemplate,
  Package,
  PackageService,
  PackageExtraCharge,
  CreatePackageRequest,
  UpdatePackageRequest,
  CreateTemplateRequest,
  GenerateInstallmentsRequest,
  DeletePaymentRequest,
  UpdatePaymentRequest,
  CreateClientRequest,
  UpdateClientRequest,
  CreateInvoiceRequest,
  UpdateInvoiceRequest,
  CreateServiceRequest,
  UpdateServiceRequest,
  CreateTeamMemberRequest,
  UpdateTeamMemberRequest,
  CreateExpenseRequest,
  UpdateExpenseRequest,
  AddPaymentRequest,
  UpdateDeliveryStageRequest,
  TeamAssignment,
  CreateTeamAssignmentRequest,
  UpdateTeamAssignmentRequest,
} from "@/backend";

export { UserRole } from "@/backend";

// Enums for delivery stages and event types
export enum DeliveryStage {
  RAW_BACKUP = "RAW_BACKUP",
  SELECTION_PENDING = "SELECTION_PENDING",
  EDITING = "EDITING",
  ALBUM_DESIGNING = "ALBUM_DESIGNING",
  PRINTING = "PRINTING",
  READY = "READY",
  DELIVERED = "DELIVERED",
}

export enum EventType {
  WEDDING = "Wedding",
  MUNDAN_CEREMONY = "Mundan Ceremony",
  MATERNITY_SHOOT = "Maternity Shoot",
  NEWBORN_SHOOT = "Newborn Shoot",
  MODEL_PORTFOLIO = "Model Portfolio",
  PERSONAL_BRANDING = "Personal Branding",
  BIRTHDAY_PARTY = "Birthday Party",
  ANNIVERSARY = "Anniversary",
  BABY_SHOWER = "Baby Shower",
  HOUSEWARMING = "Housewarming",
  CORPORATE_EVENT = "Corporate Event",
  PRODUCT_LAUNCH = "Product Launch",
  AWARD_CEREMONY = "Award Ceremony",
  OFFICE_EVENT = "Office Event",
  FOOD_SHOOT = "Food Shoot",
  ECOMMERCE_SHOOT = "Ecommerce Shoot",
  REAL_ESTATE_SHOOT = "Real Estate Shoot",
  FASHION_SHOOT = "Fashion Shoot",
  CONCERT = "Concert",
  SPORTS_EVENT = "Sports Event",
  PET_PHOTOGRAPHY = "Pet Photography",
  ART_WORKSHOP = "Art Workshop",
  TRAVEL_PROJECT = "Travel Project",
  CUSTOM_EVENT = "Custom Event",
}

export type PaymentStatus = "paid" | "partial" | "pending" | "overdue";
export type AppRole = "admin" | "editor" | "staff";

export interface AppUser {
  principal: string;
  role: AppRole;
}
