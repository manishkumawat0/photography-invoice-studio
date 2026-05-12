import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import InvoiceLib "../lib/invoice";
import ClientLib "../lib/client";
import InvoiceTypes "../types/invoice";
import ClientTypes "../types/client";
import CommonTypes "../types/common";
import StudioTypes "../types/studio";

mixin (
  accessControlState : AccessControl.AccessControlState,
  invoices : Map.Map<Text, InvoiceTypes.Invoice>,
  clients : Map.Map<Text, ClientTypes.Client>,
  studioProfile : { var profile : ?StudioTypes.StudioProfile },
  invoiceCounter : { var count : Nat },
  clientCounter : { var count : Nat },
  invoiceSeqMap : Map.Map<Text, Nat>,
) {
  public query func getAllInvoices() : async [InvoiceTypes.Invoice] {
    invoices.values().toArray();
  };

  public query func getInvoice(id : Text) : async ?InvoiceTypes.Invoice {
    invoices.get(id);
  };

  public query func getInvoicesByClient(clientId : Text) : async [InvoiceTypes.Invoice] {
    InvoiceLib.getByClient(invoices, clientId);
  };

  public query func getNextInvoiceNumber() : async Text {
    // Read-only preview: return next number without mutating seqMap
    let nanosPerDay : Int = 86_400_000_000_000;
    let now = Time.now();
    let daysSinceEpoch : Int = now / nanosPerDay;
    let approxYear : Int = 1970 + daysSinceEpoch / 365;
    let daysIntoYear : Int = daysSinceEpoch - (approxYear - 1970) * 365;
    let month : Int = if (daysIntoYear < 0) { 1 } else {
      let m = daysIntoYear / 30 + 1;
      if (m > 12) 12 else m
    };
    let yearText = approxYear.toText();
    let monthText = if (month < 10) { "0" # month.toText() } else { month.toText() };
    let prefix = yearText # "-" # monthText;
    let lastSeq = switch (invoiceSeqMap.get(prefix)) {
      case (?n) n;
      case null 0;
    };
    let nextSeq = lastSeq + 1;
    let padded = if (nextSeq < 10) { "000" # nextSeq.toText() }
      else if (nextSeq < 100) { "00" # nextSeq.toText() }
      else if (nextSeq < 1000) { "0" # nextSeq.toText() }
      else { nextSeq.toText() };
    prefix # "-" # padded;
  };

  public shared ({ caller }) func createInvoice(
    req : InvoiceTypes.CreateInvoiceRequest
  ) : async CommonTypes.Result<InvoiceTypes.Invoice> {
    invoiceCounter.count += 1;
    let invNum = InvoiceLib.generateInvoiceNumber(invoiceSeqMap, Time.now());
    // Auto-create client if clientId is empty but name + mobile are present
    let resolvedClientId = if (req.clientId == "" and req.clientName != "") {
      clientCounter.count += 1;
      let newClientReq : ClientTypes.CreateClientRequest = {
        name = req.clientName;
        mobile = req.whatsapp;
        whatsapp = req.whatsapp;
        email = "";
        address = req.address;
        city = req.city;
        venueName = req.venueName;
        venueAddress = req.venueAddress;
        notes = "";
        photoUrl = req.clientPhoto;
      };
      switch (ClientLib.create(clients, newClientReq, Time.now(), clientCounter.count)) {
        case (#ok(c)) { c.id };
        case (#err(_)) { "" };
      };
    } else { req.clientId };
    let resolvedReq : InvoiceTypes.CreateInvoiceRequest = { req with clientId = resolvedClientId };
    InvoiceLib.create(invoices, resolvedReq, invNum, Time.now(), invoiceCounter.count);
  };

  public shared ({ caller }) func updateInvoice(
    req : InvoiceTypes.UpdateInvoiceRequest
  ) : async CommonTypes.Result<InvoiceTypes.Invoice> {
    InvoiceLib.update(invoices, req, Time.now());
  };

  public shared ({ caller }) func deleteInvoice(id : Text) : async CommonTypes.Result<()> {
    InvoiceLib.delete(invoices, id);
  };

  public shared ({ caller }) func addPayment(
    req : InvoiceTypes.AddPaymentRequest
  ) : async CommonTypes.Result<InvoiceTypes.Invoice> {
    InvoiceLib.addPayment(invoices, req, Time.now());
  };

  public shared ({ caller }) func updatePayment(
    req : InvoiceTypes.UpdatePaymentRequest
  ) : async CommonTypes.Result<InvoiceTypes.Invoice> {
    InvoiceLib.updatePayment(invoices, req, Time.now());
  };

  public shared ({ caller }) func deletePayment(
    req : InvoiceTypes.DeletePaymentRequest
  ) : async CommonTypes.Result<InvoiceTypes.Invoice> {
    InvoiceLib.deletePayment(invoices, req, Time.now());
  };

  public shared ({ caller }) func updateDeliveryStage(
    req : InvoiceTypes.UpdateDeliveryStageRequest
  ) : async CommonTypes.Result<InvoiceTypes.Invoice> {
    InvoiceLib.updateDeliveryStage(invoices, req, Time.now());
  };

  public shared ({ caller }) func generateInstallments(
    req : InvoiceTypes.GenerateInstallmentsRequest
  ) : async CommonTypes.Result<InvoiceTypes.Invoice> {
    InvoiceLib.generateInstallments(invoices, req, Time.now());
  };
};
