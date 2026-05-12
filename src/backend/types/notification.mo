import CommonTypes "common";

module {
  public type Notification = {
    id : CommonTypes.Id;
    notificationType : Text;
    title : Text;
    message : Text;
    invoiceId : Text;
    clientId : Text;
    isRead : Bool;
    createdAt : CommonTypes.Timestamp;
  };
};
