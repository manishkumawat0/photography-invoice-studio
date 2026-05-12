import CommonTypes "common";

module {
  // Installment schedule entry (text-based due dates for display)
  public type Installment = {
    id : Text;
    title : Text; // e.g. "Advance Payment", "Second Installment (25%)", "Final Installment"
    amount : Float;
    dueDate : Text; // ISO date string e.g. "2026-06-01"
    paid : Bool;
    status : Text;           // pending | paid | overdue
    linkedPaymentId : ?Text; // id of the PaymentRecord that settled this installment
  };

  // Extra charge entry recorded on the invoice when actual usage exceeds the package limit.
  public type PackageExtraCharge = {
    serviceName      : Text;
    expectedQuantity : Nat;  // package-included limit
    actualQuantity   : Nat;  // what was actually delivered
    extraRate        : Nat;  // price per extra unit (INR)
    extraTotal       : Nat;  // (actualQuantity - expectedQuantity) * extraRate
  };

  public type Invoice = {
    id : CommonTypes.Id;
    invoiceNumber : Text; // format: YYYY-MM-XXXX e.g. 2026-06-0001
    clientId : Text;
    clientName : Text;
    clientPhoto : Text;
    whatsapp : Text;
    alternatePhone : Text;
    eventStartDate : Text;
    eventEndDate : Text;
    city : Text;
    address : Text;
    venueName : Text;
    venueAddress : Text;
    eventType : Text; // one of 24 event types
    weddingPrograms : [CommonTypes.WeddingProgram];
    customPrograms : [CommonTypes.CustomProgram];
    services : [CommonTypes.InvoiceService];
    teamMemberIds : [Text];
    dealAmount : Float;
    discount : Float;
    advanceReceived : Float;
    paymentHistory : [CommonTypes.PaymentRecord];
    installments : [Installment];
    status : Text; // active|cancelled|completed
    deliveryStage : Text; // raw_backup|selection_pending|editing|album_designing|printing|ready|delivered
    deliveryHistory : [CommonTypes.DeliveryHistoryEntry];
    deliveryDueDate : Text;
    deliveryEditorId : Text;
    deliveryNotes : Text;
    notes : Text;
    terms : Text;
    // Package fields (optional — populated when a package is applied)
    packageId : ?Text;
    packageName : ?Text;
    packageExtraCharges : [PackageExtraCharge];
    gstEnabled : Bool;
    createdAt : CommonTypes.Timestamp;
    updatedAt : CommonTypes.Timestamp;
  };

  public type CreateInvoiceRequest = {
    clientId : Text;
    clientName : Text;
    clientPhoto : Text;
    whatsapp : Text;
    alternatePhone : Text;
    eventStartDate : Text;
    eventEndDate : Text;
    city : Text;
    address : Text;
    venueName : Text;
    venueAddress : Text;
    eventType : Text;
    weddingPrograms : [CommonTypes.WeddingProgram];
    customPrograms : [CommonTypes.CustomProgram];
    services : [CommonTypes.InvoiceService];
    teamMemberIds : [Text];
    dealAmount : Float;
    discount : Float;
    advanceReceived : Float;
    notes : Text;
    terms : Text;
    packageId : ?Text;
    packageName : ?Text;
    packageExtraCharges : [PackageExtraCharge];
    gstEnabled : Bool;
  };

  public type UpdateInvoiceRequest = {
    id : CommonTypes.Id;
    clientId : Text;
    clientName : Text;
    clientPhoto : Text;
    whatsapp : Text;
    alternatePhone : Text;
    eventStartDate : Text;
    eventEndDate : Text;
    city : Text;
    address : Text;
    venueName : Text;
    venueAddress : Text;
    eventType : Text;
    weddingPrograms : [CommonTypes.WeddingProgram];
    customPrograms : [CommonTypes.CustomProgram];
    services : [CommonTypes.InvoiceService];
    teamMemberIds : [Text];
    dealAmount : Float;
    discount : Float;
    advanceReceived : Float;
    status : Text;
    deliveryStage : Text;
    deliveryDueDate : Text;
    deliveryEditorId : Text;
    deliveryNotes : Text;
    notes : Text;
    terms : Text;
    packageId : ?Text;
    packageName : ?Text;
    packageExtraCharges : [PackageExtraCharge];
    gstEnabled : Bool;
  };

  public type AddPaymentRequest = {
    invoiceId : CommonTypes.Id;
    payment : CommonTypes.PaymentRecord;
  };

  public type UpdateDeliveryStageRequest = {
    invoiceId : CommonTypes.Id;
    stage : Text;
    editorId : Text;
    dueDate : Text;
    notes : Text;
    changedBy : Text; // display name of the user making the change
  };

  public type UpdatePaymentRequest = {
    invoiceId : CommonTypes.Id;
    paymentId : Text; // matches PaymentRecord.id
    amount : Float;
    date : Text;
    method : Text;
    notes : Text;
  };

  public type DeletePaymentRequest = {
    invoiceId : CommonTypes.Id;
    paymentId : Text;
  };

  public type GenerateInstallmentsRequest = {
    invoiceId : CommonTypes.Id;
    eventStartDate : Text; // ISO date string e.g. "2026-06-01"
  };
};
