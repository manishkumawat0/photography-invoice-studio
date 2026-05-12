import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import DashboardLib "../lib/dashboard";
import CommonTypes "../types/common";
import InvoiceTypes "../types/invoice";
import ExpenseTypes "../types/expense";
import TeamTypes "../types/team";

mixin (
  accessControlState : AccessControl.AccessControlState,
  invoices : Map.Map<Text, InvoiceTypes.Invoice>,
  expenses : Map.Map<Text, ExpenseTypes.Expense>,
  teamMembers : Map.Map<Text, TeamTypes.TeamMember>,
) {
  public query ({ caller }) func getDashboardStats() : async CommonTypes.DashboardStats {
    DashboardLib.computeStats(invoices, expenses, teamMembers, Time.now());
  };
};
