import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import ClientTypes "types/client";
import ServiceTypes "types/service";
import InvoiceTypes "types/invoice";
import TeamTypes "types/team";
import ExpenseTypes "types/expense";
import NotificationTypes "types/notification";
import StudioTypes "types/studio";
import StudioMixin "mixins/studio-api";
import ClientMixin "mixins/client-api";
import ServiceMixin "mixins/service-api";
import InvoiceMixin "mixins/invoice-api";
import TeamMixin "mixins/team-api";
import ExpenseMixin "mixins/expense-api";
import NotificationMixin "mixins/notification-api";
import DashboardMixin "mixins/dashboard-api";
import TemplateTypes "types/template";
import TemplateMixin "mixins/template-api";
import PackageTypes "types/package";
import TeamAssignmentTypes "types/teamassignment";
import PackageMixin "mixins/package-api";
import TeamAssignmentMixin "mixins/teamassignment-api";





actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Studio profile (singleton)
  let studioProfileState = { var profile : ?StudioTypes.StudioProfile = null };

  // Counters for ID generation
  let invoiceCounter = { var count : Nat = 0 };
  let clientCounter = { var count : Nat = 0 };
  let serviceCounter = { var count : Nat = 0 };
  let teamCounter = { var count : Nat = 0 };
  let expenseCounter = { var count : Nat = 0 };
  let notifCounter = { var count : Nat = 0 };

  // Core collections
  let clients = Map.empty<Text, ClientTypes.Client>();
  let services = Map.empty<Text, ServiceTypes.Service>();
  let invoices = Map.empty<Text, InvoiceTypes.Invoice>();
  let teamMembers = Map.empty<Text, TeamTypes.TeamMember>();
  let expenses = Map.empty<Text, ExpenseTypes.Expense>();
  let notifications = Map.empty<Text, NotificationTypes.Notification>();

  // Invoice sequence map for YYYY-MM-XXXX numbering
  let invoiceSeqMap = Map.empty<Text, Nat>();

  // Template collections
  let templates = Map.empty<Text, TemplateTypes.CustomTemplate>();
  let templateCounter = { var count : Nat = 0 };

  // Package collections
  let packages = Map.empty<Text, PackageTypes.Package>();
  let packageCounter = { var count : Nat = 0 };

  // Team assignment collections
  let teamAssignments = Map.empty<Text, TeamAssignmentTypes.TeamAssignment>();
  let assignmentCounter = { var count : Nat = 0 };

  // Include domain mixins
  include StudioMixin(accessControlState, studioProfileState);
  include ClientMixin(accessControlState, clients, clientCounter);
  include ServiceMixin(accessControlState, services, serviceCounter);
  include InvoiceMixin(accessControlState, invoices, clients, studioProfileState, invoiceCounter, clientCounter, invoiceSeqMap);
  include TeamMixin(accessControlState, teamMembers, teamCounter);
  include ExpenseMixin(accessControlState, expenses, expenseCounter);
  include NotificationMixin(accessControlState, notifications, invoices, notifCounter);
  include DashboardMixin(accessControlState, invoices, expenses, teamMembers);
  include TemplateMixin(accessControlState, templates, templateCounter);
  include PackageMixin(accessControlState, packages, packageCounter);
  include TeamAssignmentMixin(accessControlState, teamAssignments, assignmentCounter);
};
