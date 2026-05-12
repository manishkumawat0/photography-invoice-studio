import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import NotificationLib "../lib/notification";
import NotificationTypes "../types/notification";
import InvoiceTypes "../types/invoice";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  notifications : Map.Map<Text, NotificationTypes.Notification>,
  invoices : Map.Map<Text, InvoiceTypes.Invoice>,
  notifCounter : { var count : Nat },
) {
  public query ({ caller }) func getNotifications() : async [NotificationTypes.Notification] {
    notifications.values().toArray();
  };

  public shared ({ caller }) func markNotificationRead(id : Text) : async CommonTypes.Result<()> {
    NotificationLib.markRead(notifications, id);
  };

  public shared ({ caller }) func generateNotifications() : async Nat {
    NotificationLib.generate(notifications, invoices, Time.now(), notifCounter);
  };
};
