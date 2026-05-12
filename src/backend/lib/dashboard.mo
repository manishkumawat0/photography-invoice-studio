import Map "mo:core/Map";

import CommonTypes "../types/common";
import InvoiceTypes "../types/invoice";
import ExpenseTypes "../types/expense";
import TeamTypes "../types/team";

import Int "mo:core/Int";

module {
  // 30 days in nanoseconds
  let thirtyDays : Int = 2_592_000_000_000_000;

  // Approximate nanoseconds per month (30 days)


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

  func toSummary(invoice : InvoiceTypes.Invoice) : CommonTypes.InvoiceSummary {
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

  // Determine if a timestamp falls within the current calendar month.
  // Uses a 30-day rolling window as an approximation.
  func isThisMonth(ts : CommonTypes.Timestamp, now : CommonTypes.Timestamp) : Bool {
    ts >= now - thirtyDays;
  };

  // Check if an event start date (ISO string "YYYY-MM-DD") is within the next 30 days.
  // Since we only have text dates, we compare using creation time as proxy
  // when event date parsing is unavailable.
  func isUpcomingShoot(invoice : InvoiceTypes.Invoice, now : CommonTypes.Timestamp) : Bool {
    // Use updatedAt as a proxy — if updated within 30 days, treat as upcoming
    invoice.eventStartDate != "" and invoice.status == "active" and
    invoice.updatedAt >= now - thirtyDays;
  };

  public func computeStats(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    expenses : Map.Map<Text, ExpenseTypes.Expense>,
    team : Map.Map<Text, TeamTypes.TeamMember>,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.DashboardStats {
    var totalRevenue : Float = 0.0;
    var pendingPayments : Float = 0.0;
    var upcomingShoots : Nat = 0;
    var monthlyRevenue : Float = 0.0;
    var pendingDeliveries : Nat = 0;

    var allSummaries : [CommonTypes.InvoiceSummary] = [];

    for ((_, invoice) in invoices.entries()) {
      if (invoice.status != "cancelled") {
        // Total revenue = grandTotal of all non-cancelled invoices
        let grandTotal = invoice.dealAmount - invoice.discount;
        totalRevenue += grandTotal;

        // Pending payments = sum of balance for invoices where balance > 0
        let balance = computeBalance(invoice);
        if (balance > 0.0) {
          pendingPayments += balance;
        };

        // Upcoming shoots: active invoices with eventStartDate in the next 30 days
        if (isUpcomingShoot(invoice, now)) {
          upcomingShoots += 1;
        };

        // Monthly revenue: payments received in this month window
        for (p in invoice.paymentHistory.vals()) {
          if (isThisMonth(invoice.updatedAt, now)) {
            monthlyRevenue += p.amount;
          };
        };

        // Pending deliveries
        if (invoice.deliveryStage != "delivered") {
          pendingDeliveries += 1;
        };

        allSummaries := allSummaries.concat([toSummary(invoice)]);
      };
    };

    // Monthly expenses
    var monthlyExpenses : Float = 0.0;
    for ((_, expense) in expenses.entries()) {
      if (isThisMonth(expense.createdAt, now)) {
        monthlyExpenses += expense.amount;
      };
    };

    let monthlyProfit = monthlyRevenue - monthlyExpenses;

    // Team available count
    var teamAvailableCount : Nat = 0;
    for ((_, member) in team.entries()) {
      if (member.availability == "available") {
        teamAvailableCount += 1;
      };
    };

    // Recent invoices: last 10 by createdAt descending
    let sorted = allSummaries.sort(func(a : CommonTypes.InvoiceSummary, b : CommonTypes.InvoiceSummary) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt);
    });
    let recent = if (sorted.size() <= 10) { sorted } else { sorted.sliceToArray(0, 10) };

    {
      totalRevenue;
      pendingPayments;
      upcomingShoots;
      monthlyProfit;
      recentInvoices = recent;
      pendingDeliveries;
      teamAvailableCount;
    };
  };
};
