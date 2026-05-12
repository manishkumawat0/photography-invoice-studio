import CommonTypes "common";

module {
  public type Expense = {
    id : CommonTypes.Id;
    title : Text;
    amount : Float;
    date : Text;
    category : Text; // petrol|food|hotel|salary|printing|equipment|rent|travel|misc
    clientId : Text;
    invoiceId : Text;
    notes : Text;
    createdAt : CommonTypes.Timestamp;
  };

  public type CreateExpenseRequest = {
    title : Text;
    amount : Float;
    date : Text;
    category : Text;
    clientId : Text;
    invoiceId : Text;
    notes : Text;
  };

  public type UpdateExpenseRequest = {
    id : CommonTypes.Id;
    title : Text;
    amount : Float;
    date : Text;
    category : Text;
    clientId : Text;
    invoiceId : Text;
    notes : Text;
  };
};
