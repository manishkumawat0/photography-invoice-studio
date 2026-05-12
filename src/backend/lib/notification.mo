import Map "mo:core/Map";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import NotificationTypes "../types/notification";
import InvoiceTypes "../types/invoice";
import CommonTypes "../types/common";

module {
  func makeId(now : CommonTypes.Timestamp, salt : Nat) : Text {
    "notif-" # now.toText() # "-" # salt.toText();
  };

  // 30 days in nanoseconds
  let thirtyDays : Int = 2_592_000_000_000_000;

  public func generate(
    notifications : Map.Map<Text, NotificationTypes.Notification>,
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    now : CommonTypes.Timestamp,
    counter : { var count : Nat },
  ) : Nat {
    var added : Nat = 0;
    for ((_, invoice) in invoices.entries()) {
      if (invoice.status != "cancelled") {
        let balance = computeBalance(invoice);
        if (balance > 0.0) {
          counter.count += 1;
          let notifId = makeId(now, counter.count);
          let notif : NotificationTypes.Notification = {
            id = notifId;
            notificationType = "payment_reminder";
            title = "Payment Reminder";
            message = "Balance pending for " # invoice.clientName;
            invoiceId = invoice.id;
            clientId = invoice.clientId;
            isRead = false;
            createdAt = now;
          };
          notifications.add(notifId, notif);
          added += 1;
        };
        if (invoice.deliveryStage != "delivered" and invoice.createdAt + thirtyDays < now) {
          counter.count += 1;
          let notifId = makeId(now, counter.count);
          let notif : NotificationTypes.Notification = {
            id = notifId;
            notificationType = "delivery_reminder";
            title = "Delivery Pending";
            message = "Delivery pending for " # invoice.clientName # " - Stage: " # invoice.deliveryStage;
            invoiceId = invoice.id;
            clientId = invoice.clientId;
            isRead = false;
            createdAt = now;
          };
          notifications.add(notifId, notif);
          added += 1;
        };
      };
    };
    added;
  };

  public func markRead(
    notifications : Map.Map<Text, NotificationTypes.Notification>,
    id : CommonTypes.Id,
  ) : CommonTypes.Result<()> {
    switch (notifications.get(id)) {
      case null { #err("Notification not found") };
      case (?existing) {
        let updated : NotificationTypes.Notification = { existing with isRead = true };
        notifications.add(id, updated);
        #ok(());
      };
    };
  };

  func computeBalance(invoice : InvoiceTypes.Invoice) : Float {
    let totalPaid = invoice.paymentHistory.foldLeft(
      0.0,
      func(acc : Float, p : CommonTypes.PaymentRecord) : Float {
        acc + p.amount;
      },
    );
    let base = invoice.dealAmount - invoice.discount;
    if (base > totalPaid) { base - totalPaid } else { 0.0 };
  };
};
