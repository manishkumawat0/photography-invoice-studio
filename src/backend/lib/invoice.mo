import Map "mo:core/Map";
import InvoiceTypes "../types/invoice";
import CommonTypes "../types/common";

module {
  // ── Date arithmetic helpers ────────────────────────────────────────────────
  // Parse an ISO date string "YYYY-MM-DD" into a simple integer day-count
  // relative to 2000-01-01 so we can do arithmetic without full calendar logic.
  func parseDateToDays(iso : Text) : ?Int {
    let parts = iso.split(#char '-').toArray();
    if (parts.size() != 3) { return null };
    let yOpt = parts[0].toInt();
    let mOpt = parts[1].toInt();
    let dOpt = parts[2].toInt();
    switch (yOpt, mOpt, dOpt) {
      case (?y, ?m, ?d) {
        // Days since epoch (rough, for relative arithmetic only)
        let yearDays = (y - 1970) * 365 + (y - 1970) / 4;
        let monthDays : [Nat] = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
        let mIdx : Int = if (m >= 1 and m <= 12) { m - 1 } else { 0 };
        ?(yearDays + monthDays[mIdx.toNat()] + d - 1);
      };
      case _ { null };
    };
  };

  // Format an integer day-count back into "YYYY-MM-DD".
  func daysToIsoDate(days : Int) : Text {
    let d4 = days + 1;
    let approxY : Int = 1970 + d4 / 365;
    let rem : Int = d4 - (approxY - 1970) * 365 - (approxY - 1970) / 4;
    let monthDays : [Int] = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    var month : Int = 1;
    var remaining : Int = if (rem > 0) { rem } else { 1 };
    var idx : Int = 0;
    while (idx < 12 and remaining > monthDays[idx.toNat()]) {
      remaining -= monthDays[idx.toNat()];
      idx += 1;
      month += 1;
    };
    let yStr = approxY.toText();
    let mStr = if (month < 10) { "0" # month.toText() } else { month.toText() };
    let dStr = if (remaining < 10) { "0" # remaining.toText() } else { remaining.toText() };
    yStr # "-" # mStr # "-" # dStr;
  };

  // Add N calendar months to an ISO date string (approximate: 30 days per month).
  func addMonths(iso : Text, months : Int) : Text {
    switch (parseDateToDays(iso)) {
      case null { iso };
      case (?d) { daysToIsoDate(d + months * 30) };
    };
  };

  // Build the 3-installment schedule per the payment rules:
  //   Advance  = MAX(50% of net, 20000) — due immediately
  //   Second   = 25% of net — due midway between eventStartDate and eventEndDate
  //   Third    = remaining balance — due 1 month after eventEndDate
  func buildInstallments(
    dealAmount : Float,
    discount : Float,
    startDate : Text,
    endDate : Text,
  ) : [InvoiceTypes.Installment] {
    let total = dealAmount - discount;
    if (total <= 0.0 or startDate == "") { return [] };
    let minAdvance : Float = 20000.0;
    let fiftyPct = total * 0.5;
    let advance = if (fiftyPct > minAdvance) { fiftyPct } else { minAdvance };
    let remaining = total - advance;
    let second = total * 0.25;
    let third = remaining - second;
    // Mid-event due date
    let midDate = switch (parseDateToDays(startDate), parseDateToDays(endDate)) {
      case (?s, ?e) {
        let mid = s + (e - s) / 2;
        daysToIsoDate(mid);
      };
      case _ { startDate };
    };
    let thirdDate = if (endDate != "") { addMonths(endDate, 1) } else { addMonths(startDate, 1) };
    [
      {
        id = "inst-1";
        title = "Advance Payment";
        amount = advance;
        dueDate = startDate;
        paid = false;
        status = "pending";
        linkedPaymentId = null;
      },
      {
        id = "inst-2";
        title = "Second Installment (25%)";
        amount = second;
        dueDate = midDate;
        paid = false;
        status = "pending";
        linkedPaymentId = null;
      },
      {
        id = "inst-3";
        title = "Final Installment";
        amount = if (third > 0.0) { third } else { 0.0 };
        dueDate = thirdDate;
        paid = false;
        status = "pending";
        linkedPaymentId = null;
      },
    ];
  };

  // After a payment is added/updated, link to and mark the best-matching
  // unpaid installment as 'paid', and mark overdue installments.
  func reconcileInstallments(
    installments : [InvoiceTypes.Installment],
    _history : [CommonTypes.PaymentRecord],
    paymentId : Text,
    paymentAmount : Float,
    now : CommonTypes.Timestamp,
  ) : [InvoiceTypes.Installment] {
    let nanosPerDay : Int = 86_400_000_000_000;
    let todayDays : Int = now / nanosPerDay;
    // Find the first pending installment whose amount is closest to the payment
    var bestIdx : ?Nat = null;
    var bestDiff : Float = 9_999_999_999.0;
    var i : Nat = 0;
    while (i < installments.size()) {
      let inst = installments[i];
      if (not inst.paid) {
        let diff = if (inst.amount > paymentAmount) { inst.amount - paymentAmount } else { paymentAmount - inst.amount };
        if (diff < bestDiff) {
          bestDiff := diff;
          bestIdx := ?i;
        };
      };
      i += 1;
    };
    installments.mapEntries(
      func(inst : InvoiceTypes.Installment, idx : Nat) : InvoiceTypes.Installment {
        // Mark best-match as paid
        switch (bestIdx) {
          case (?bi) {
            if (idx == bi) {
              return { inst with paid = true; status = "paid"; linkedPaymentId = ?paymentId };
            };
          };
          case null {};
        };
        // Mark overdue if past due date and still pending
        if (not inst.paid and inst.status == "pending") {
          let dueDaysOpt = parseDateToDays(inst.dueDate);
          switch (dueDaysOpt) {
            case (?dd) {
              if (todayDays > dd) {
                return { inst with status = "overdue" };
              };
            };
            case null {};
          };
        };
        inst;
      }
    );
  };

func makeId(now : Int, salt : Nat) : Text {
    "invoice-" # now.toText() # "-" # salt.toText();
  };

  func padNumber(n : Nat, width : Nat) : Text {
    let s = n.toText();
    let len = s.size();
    if (len >= width) {
      s;
    } else {
      var padding = "";
      var i : Nat = 0;
      let needed : Nat = width - len; // safe: inside else branch where len < width
      while (i < needed) {
        padding := padding # "0";
        i += 1;
      };
      padding # s;
    };
  };

  // YYYY-MM-XXXX invoice number format.
  // seqMap maps "YYYY-MM" -> last used sequence number.
  public func generateInvoiceNumber(
    seqMap : Map.Map<Text, Nat>,
    now : CommonTypes.Timestamp,
  ) : Text {
    let nanosPerDay : Int = 86_400_000_000_000;
    let daysSinceEpoch : Int = now / nanosPerDay;
    // Approximate year/month from days since Unix epoch (1970-01-01)
    // Average Gregorian year ≈ 365.2425 days
    let approxYear : Int = 1970 + daysSinceEpoch / 365;
    // Approximate remaining days in year
    let daysIntoYear : Int = daysSinceEpoch - (approxYear - 1970) * 365;
    let month : Int = if (daysIntoYear < 0) { 1 } else {
      let m = daysIntoYear / 30 + 1;
      if (m > 12) 12 else m
    };
    let yearText = approxYear.toText();
    let monthText = if (month < 10) { "0" # month.toText() } else { month.toText() };
    let prefix = yearText # "-" # monthText;
    let lastSeq = switch (seqMap.get(prefix)) {
      case (?n) n;
      case null 0;
    };
    let nextSeq = lastSeq + 1;
    seqMap.add(prefix, nextSeq);
    prefix # "-" # padNumber(nextSeq, 4);
  };

  public func computeBalance(invoice : InvoiceTypes.Invoice) : Float {
    let totalPaid = invoice.paymentHistory.foldLeft(
      0.0,
      func(acc : Float, p : CommonTypes.PaymentRecord) : Float {
        acc + p.amount;
      },
    );
    let base = invoice.dealAmount - invoice.discount;
    if (base > totalPaid) { base - totalPaid } else { 0.0 };
  };

  public func toSummary(invoice : InvoiceTypes.Invoice) : CommonTypes.InvoiceSummary {
    {
      id = invoice.id;
      invoiceNumber = invoice.invoiceNumber;
      clientName = invoice.clientName;
      eventType = invoice.eventType;
      status = invoice.status;
      dealAmount = invoice.dealAmount;
      balanceDue = computeBalance(invoice);
      deliveryStage = invoice.deliveryStage;
      createdAt = invoice.createdAt;
    };
  };

  public func create(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    req : InvoiceTypes.CreateInvoiceRequest,
    invoiceNumber : Text,
    now : CommonTypes.Timestamp,
    idSalt : Nat,
  ) : CommonTypes.Result<InvoiceTypes.Invoice> {
    if (req.clientName == "") {
      return #err("Client name is required");
    };
    let id = makeId(now, idSalt);
    let auto = buildInstallments(req.dealAmount, req.discount, req.eventStartDate, req.eventEndDate);
    let invoice : InvoiceTypes.Invoice = {
      id;
      invoiceNumber;
      clientId = req.clientId;
      clientName = req.clientName;
      clientPhoto = req.clientPhoto;
      whatsapp = req.whatsapp;
      alternatePhone = req.alternatePhone;
      eventStartDate = req.eventStartDate;
      eventEndDate = req.eventEndDate;
      city = req.city;
      address = req.address;
      venueName = req.venueName;
      venueAddress = req.venueAddress;
      eventType = req.eventType;
      weddingPrograms = req.weddingPrograms;
      customPrograms = req.customPrograms;
      services = req.services;
      teamMemberIds = req.teamMemberIds;
      dealAmount = req.dealAmount;
      discount = req.discount;
      advanceReceived = req.advanceReceived;
      paymentHistory = [];
      status = "active";
      deliveryStage = "raw_backup";
      deliveryDueDate = "";
      deliveryEditorId = "";
      deliveryNotes = "";
      deliveryHistory = [];
      installments = auto;
      notes = req.notes;
      terms = req.terms;
      packageId = req.packageId;
      packageName = req.packageName;
      packageExtraCharges = req.packageExtraCharges;
      gstEnabled = req.gstEnabled;
      createdAt = now;
      updatedAt = now;
    };
    invoices.add(id, invoice);
    #ok(invoice);
  };

  public func update(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    req : InvoiceTypes.UpdateInvoiceRequest,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.Result<InvoiceTypes.Invoice> {
    switch (invoices.get(req.id)) {
      case null { #err("Invoice not found") };
      case (?existing) {
        // Re-generate installments only when deal amount or dates changed and
        // there are no already-paid installments.
        let anyPaid = existing.installments.find(
          func(i : InvoiceTypes.Installment) : Bool { i.paid }
        );
        let newInstallments = switch (anyPaid) {
          case (?_) { existing.installments }; // keep existing if any are paid
          case null {
            buildInstallments(req.dealAmount, req.discount, req.eventStartDate, req.eventEndDate);
          };
        };
        let updated : InvoiceTypes.Invoice = {
          existing with
          clientId = req.clientId;
          clientName = req.clientName;
          clientPhoto = req.clientPhoto;
          whatsapp = req.whatsapp;
          alternatePhone = req.alternatePhone;
          eventStartDate = req.eventStartDate;
          eventEndDate = req.eventEndDate;
          city = req.city;
          address = req.address;
          venueName = req.venueName;
          venueAddress = req.venueAddress;
          eventType = req.eventType;
          weddingPrograms = req.weddingPrograms;
          customPrograms = req.customPrograms;
          services = req.services;
          teamMemberIds = req.teamMemberIds;
          dealAmount = req.dealAmount;
          discount = req.discount;
          advanceReceived = req.advanceReceived;
          status = req.status;
          deliveryStage = req.deliveryStage;
          deliveryDueDate = req.deliveryDueDate;
          deliveryEditorId = req.deliveryEditorId;
          deliveryNotes = req.deliveryNotes;
          notes = req.notes;
          terms = req.terms;
          packageId = req.packageId;
          packageName = req.packageName;
          packageExtraCharges = req.packageExtraCharges;
          gstEnabled = req.gstEnabled;
          installments = newInstallments;
          updatedAt = now;
        };
        invoices.add(req.id, updated);
        #ok(updated);
      };
    };
  };

  public func delete(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    id : CommonTypes.Id,
  ) : CommonTypes.Result<()> {
    switch (invoices.get(id)) {
      case null { #err("Invoice not found") };
      case (?_) {
        invoices.remove(id);
        #ok(());
      };
    };
  };

  public func addPayment(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    req : InvoiceTypes.AddPaymentRequest,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.Result<InvoiceTypes.Invoice> {
    switch (invoices.get(req.invoiceId)) {
      case null { #err("Invoice not found") };
      case (?existing) {
        let newHistory = existing.paymentHistory.concat([req.payment]);
        let totalPaid = newHistory.foldLeft(
          0.0,
          func(acc : Float, p : CommonTypes.PaymentRecord) : Float {
            acc + p.amount;
          },
        );
        let updatedInstallments = reconcileInstallments(existing.installments, newHistory, req.payment.id, req.payment.amount, now);
        let updated : InvoiceTypes.Invoice = {
          existing with
          paymentHistory = newHistory;
          advanceReceived = totalPaid;
          installments = updatedInstallments;
          updatedAt = now;
        };
        invoices.add(req.invoiceId, updated);
        #ok(updated);
      };
    };
  };

  public func updateDeliveryStage(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    req : InvoiceTypes.UpdateDeliveryStageRequest,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.Result<InvoiceTypes.Invoice> {
    switch (invoices.get(req.invoiceId)) {
      case null { #err("Invoice not found") };
      case (?existing) {
        let historyEntry : CommonTypes.DeliveryHistoryEntry = {
          stage = req.stage;
          notes = req.notes;
          assignedEditor = req.editorId;
          completedAt = now;
          changedBy = req.changedBy;
        };
        let newHistory = existing.deliveryHistory.concat([historyEntry]);
        let updated : InvoiceTypes.Invoice = {
          existing with
          deliveryStage = req.stage;
          deliveryEditorId = req.editorId;
          deliveryDueDate = req.dueDate;
          deliveryNotes = req.notes;
          deliveryHistory = newHistory;
          updatedAt = now;
        };
        invoices.add(req.invoiceId, updated);
        #ok(updated);
      };
    };
  };

  public func getByClient(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    clientId : Text,
  ) : [InvoiceTypes.Invoice] {
    invoices.values().filter(func(inv : InvoiceTypes.Invoice) : Bool {
      inv.clientId == clientId;
    }).toArray();
  };

  public func updatePayment(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    req : InvoiceTypes.UpdatePaymentRequest,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.Result<InvoiceTypes.Invoice> {
    switch (invoices.get(req.invoiceId)) {
      case null { #err("Invoice not found") };
      case (?existing) {
        let paymentExists = existing.paymentHistory.find(
          func(p : CommonTypes.PaymentRecord) : Bool { p.id == req.paymentId }
        );
        switch (paymentExists) {
          case null { #err("Payment not found") };
          case (?_) {
            let newHistory = existing.paymentHistory.map(
              func(p : CommonTypes.PaymentRecord) : CommonTypes.PaymentRecord {
                if (p.id == req.paymentId) {
                  { p with amount = req.amount; date = req.date; method = req.method; notes = req.notes; updatedAt = ?now; updatedBy = ?"user" }
                } else { p };
              }
            );
            let totalPaid = newHistory.foldLeft(
              0.0,
              func(acc : Float, p : CommonTypes.PaymentRecord) : Float { acc + p.amount },
            );
            let updatedInstallments = reconcileInstallments(existing.installments, newHistory, req.paymentId, req.amount, now);
            let updated : InvoiceTypes.Invoice = {
              existing with
              paymentHistory = newHistory;
              advanceReceived = totalPaid;
              installments = updatedInstallments;
              updatedAt = now;
            };
            invoices.add(req.invoiceId, updated);
            #ok(updated);
          };
        };
      };
    };
  };

  public func deletePayment(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    req : InvoiceTypes.DeletePaymentRequest,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.Result<InvoiceTypes.Invoice> {
    switch (invoices.get(req.invoiceId)) {
      case null { #err("Invoice not found") };
      case (?existing) {
        let paymentExists = existing.paymentHistory.find(
          func(p : CommonTypes.PaymentRecord) : Bool { p.id == req.paymentId }
        );
        switch (paymentExists) {
          case null { #err("Payment not found") };
          case (?_) {
            let newHistory = existing.paymentHistory.filter(
              func(p : CommonTypes.PaymentRecord) : Bool { p.id != req.paymentId }
            );
            let totalPaid = newHistory.foldLeft(
              0.0,
              func(acc : Float, p : CommonTypes.PaymentRecord) : Float { acc + p.amount },
            );
            // Un-link deleted payment from installments; revert to pending
            let updatedInstallments = existing.installments.map(
              func(i : InvoiceTypes.Installment) : InvoiceTypes.Installment {
                switch (i.linkedPaymentId) {
                  case (?pid) {
                    if (pid == req.paymentId) {
                      { i with paid = false; status = "pending"; linkedPaymentId = null };
                    } else { i };
                  };
                  case null { i };
                };
              }
            );
            let updated : InvoiceTypes.Invoice = {
              existing with
              paymentHistory = newHistory;
              advanceReceived = totalPaid;
              installments = updatedInstallments;
              updatedAt = now;
            };
            invoices.add(req.invoiceId, updated);
            #ok(updated);
          };
        };
      };
    };
  };

  // Generate a 3-installment schedule based on event start date.
  // Dates are stored as offset descriptions since we receive ISO text.
  // Returns the installment schedule stored on the invoice.
  // Regenerate installments from invoice fields (called directly or used internally)
  public func generateInstallments(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    req : InvoiceTypes.GenerateInstallmentsRequest,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.Result<InvoiceTypes.Invoice> {
    switch (invoices.get(req.invoiceId)) {
      case null { #err("Invoice not found") };
      case (?existing) {
        let newSched = buildInstallments(existing.dealAmount, existing.discount, req.eventStartDate, existing.eventEndDate);
        let updated : InvoiceTypes.Invoice = {
          existing with
          installments = newSched;
          updatedAt = now;
        };
        invoices.add(req.invoiceId, updated);
        #ok(updated);
      };
    };
  };
};
