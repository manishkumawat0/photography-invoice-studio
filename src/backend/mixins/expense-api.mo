import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import ExpenseLib "../lib/expense";
import ExpenseTypes "../types/expense";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  expenses : Map.Map<Text, ExpenseTypes.Expense>,
  expenseCounter : { var count : Nat },
) {
  public query func getAllExpenses() : async [ExpenseTypes.Expense] {
    expenses.values().toArray();
  };

  public query func getExpense(id : Text) : async ?ExpenseTypes.Expense {
    expenses.get(id);
  };

  public query func getExpensesByClient(clientId : Text) : async [ExpenseTypes.Expense] {
    ExpenseLib.getByClient(expenses, clientId);
  };

  public shared ({ caller }) func createExpense(
    req : ExpenseTypes.CreateExpenseRequest
  ) : async CommonTypes.Result<ExpenseTypes.Expense> {
    expenseCounter.count += 1;
    ExpenseLib.create(expenses, req, Time.now(), expenseCounter.count);
  };

  public shared ({ caller }) func updateExpense(
    req : ExpenseTypes.UpdateExpenseRequest
  ) : async CommonTypes.Result<ExpenseTypes.Expense> {
    ExpenseLib.update(expenses, req);
  };

  public shared ({ caller }) func deleteExpense(id : Text) : async CommonTypes.Result<()> {
    ExpenseLib.delete(expenses, id);
  };
};
