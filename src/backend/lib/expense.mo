import Map "mo:core/Map";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import ExpenseTypes "../types/expense";
import CommonTypes "../types/common";

module {
  func makeId(now : CommonTypes.Timestamp, salt : Nat) : Text {
    "expense-" # now.toText() # "-" # salt.toText();
  };

  public func create(
    expenses : Map.Map<Text, ExpenseTypes.Expense>,
    req : ExpenseTypes.CreateExpenseRequest,
    now : CommonTypes.Timestamp,
    idSalt : Nat,
  ) : CommonTypes.Result<ExpenseTypes.Expense> {
    if (req.title == "") {
      return #err("Expense title is required");
    };
    let id = makeId(now, idSalt);
    let expense : ExpenseTypes.Expense = {
      id;
      title = req.title;
      amount = req.amount;
      date = req.date;
      category = req.category;
      clientId = req.clientId;
      invoiceId = req.invoiceId;
      notes = req.notes;
      createdAt = now;
    };
    expenses.add(id, expense);
    #ok(expense);
  };

  public func update(
    expenses : Map.Map<Text, ExpenseTypes.Expense>,
    req : ExpenseTypes.UpdateExpenseRequest,
  ) : CommonTypes.Result<ExpenseTypes.Expense> {
    switch (expenses.get(req.id)) {
      case null { #err("Expense not found") };
      case (?existing) {
        let updated : ExpenseTypes.Expense = {
          existing with
          title = req.title;
          amount = req.amount;
          date = req.date;
          category = req.category;
          clientId = req.clientId;
          invoiceId = req.invoiceId;
          notes = req.notes;
        };
        expenses.add(req.id, updated);
        #ok(updated);
      };
    };
  };

  public func delete(
    expenses : Map.Map<Text, ExpenseTypes.Expense>,
    id : CommonTypes.Id,
  ) : CommonTypes.Result<()> {
    switch (expenses.get(id)) {
      case null { #err("Expense not found") };
      case (?_) {
        expenses.remove(id);
        #ok(());
      };
    };
  };

  public func getByClient(
    expenses : Map.Map<Text, ExpenseTypes.Expense>,
    clientId : Text,
  ) : [ExpenseTypes.Expense] {
    expenses.values().filter(func(e : ExpenseTypes.Expense) : Bool {
      e.clientId == clientId;
    }).toArray();
  };
};
