
module {
  public type Id = Text;
  public type Timestamp = Int;

  // Shared Result type alias
  public type Result<T> = { #ok : T; #err : Text };

  // Equipment record (for team members)
  public type Equipment = {
    camera : Bool;
    lens : Bool;
    drone : Bool;
    lights : Bool;
    gimbal : Bool;
    battery : Bool;
    tripod : Bool;
  };

  // Wedding program type
  public type WeddingProgram = {
    programType : Text; // engagement|mata_ji_pujan|ganesh_pujan|haldi|mamera|mehndi|sangeet|fere|reception|barat
    enabled : Bool;
    isChecked : Bool;
    date : Text;
    time : Text;
    notes : Text;
    startPoint : Text; // barat only
    destination : Text; // barat only
  };

  // Custom program
  public type CustomProgram = {
    name : Text;
    date : Text;
    time : Text;
    notes : Text;
  };

  // Delivery history entry for tracking stage transitions
  public type DeliveryHistoryEntry = {
    stage : Text;
    completedAt : Timestamp;
    notes : Text;
    assignedEditor : Text;
    changedBy : Text; // display name of the editor who made the change
  };

  // Wedding program template (for saving custom templates permanently)
  public type WeddingTemplate = {
    id : Text;
    name : Text;
    isDefault : Bool;
    createdAt : Timestamp;
  };

  // Installment schedule entry
  public type InstallmentSchedule = {
    id : Text;
    invoiceId : Text;
    dueDate : Timestamp;
    amount : Float;
    isPaid : Bool;
    paidAt : ?Timestamp;
    reminderSent : Bool;
    status : Text;           // pending | paid | overdue
    linkedPaymentId : ?Text; // id of the PaymentRecord that settled this installment
  };

  // Payment record (embedded in invoice)
  public type PaymentRecord = {
    id : Id;
    amount : Float;
    date : Text;
    method : Text; // cash|upi|bank_transfer|cheque|other
    notes : Text;
    updatedAt : ?Timestamp;
    updatedBy : ?Text;
  };

  // Invoice service (embedded in invoice)
  public type InvoiceService = {
    serviceId : Text;
    serviceName : Text;
    pricingType : Text; // fixed|per_hour|per_sheet
    quantity : Float;
    rate : Float;
    total : Float;
    notes : Text;
    category : Text; // Cinematic|Drone|Traditional|Album|Custom
  };

  // Dashboard stats
  public type DashboardStats = {
    totalRevenue : Float;
    pendingPayments : Float;
    upcomingShoots : Nat;
    monthlyProfit : Float;
    recentInvoices : [InvoiceSummary];
    pendingDeliveries : Nat;
    teamAvailableCount : Nat;
  };

  public type InvoiceSummary = {
    id : Id;
    invoiceNumber : Text;
    clientName : Text;
    eventType : Text;
    status : Text;
    dealAmount : Float;
    balanceDue : Float;
    deliveryStage : Text;
    createdAt : Timestamp;
  };
};
