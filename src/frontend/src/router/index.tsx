import { withPageErrorBoundary } from "@/components/ErrorBoundary";
import { useAuth } from "@/hooks/useAuth";
import CalendarPage from "@/pages/CalendarPage";
import ClientProfilePage from "@/pages/ClientProfilePage";
import ClientsPage from "@/pages/ClientsPage";
import CreateInvoicePage from "@/pages/CreateInvoicePage";
import DashboardPage from "@/pages/DashboardPage";
import DeliveryPage from "@/pages/DeliveryPage";
import EditInvoicePage from "@/pages/EditInvoicePage";
import ExpensesPage from "@/pages/ExpensesPage";
import InvoiceDetailPage from "@/pages/InvoiceDetailPage";
import InvoicesPage from "@/pages/InvoicesPage";
import LoginPage from "@/pages/LoginPage";
import ReportsPage from "@/pages/ReportsPage";
import ServicesPage from "@/pages/ServicesPage";
import SettingsPage from "@/pages/SettingsPage";
import SetupPage from "@/pages/SetupPage";
import SplashPage from "@/pages/SplashPage";
import TeamMemberPage from "@/pages/TeamMemberPage";
import TeamPage from "@/pages/TeamPage";
import { useStudioStore } from "@/stores/useStudioStore";
import {
  Navigate,
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

// ---- Guards ----

function ProtectedOutlet() {
  const { isAuthenticated, isHydrated: isAuthHydrated } = useAuth();
  const isSetupComplete = useStudioStore((s) => s.isSetupComplete);
  const isStudioHydrated = useStudioStore((s) => s.isHydrated);

  try {
    if (!isAuthHydrated || !isStudioHydrated) return null;
    if (!isAuthenticated) return <Navigate to="/login" />;
    if (!isSetupComplete && window.location.pathname !== "/setup") {
      return <Navigate to="/setup" />;
    }
    return <Outlet />;
  } catch (err) {
    console.error("[ProtectedOutlet] Auth guard error:", err);
    return <Navigate to="/login" />;
  }
}

// ---- Routes ----

const rootRoute = createRootRoute({
  component: Outlet,
});

const splashRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/splash",
  component: SplashPage,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <Navigate to="/splash" />,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const setupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/setup",
  component: SetupPage,
});

// Protected parent route
const protectedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "protected",
  component: ProtectedOutlet,
});

const dashboardRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/dashboard",
  component: withPageErrorBoundary(DashboardPage, "Dashboard"),
});

const clientsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/clients",
  component: withPageErrorBoundary(ClientsPage, "Clients"),
});

const clientProfileRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/clients/$clientId",
  component: withPageErrorBoundary(ClientProfilePage, "Client Profile"),
});

const invoicesRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/invoices",
  component: withPageErrorBoundary(InvoicesPage, "Invoices"),
});

const createInvoiceRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/invoices/new",
  component: withPageErrorBoundary(CreateInvoicePage, "Create Invoice"),
});

const invoiceDetailRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/invoices/$invoiceId",
  component: withPageErrorBoundary(InvoiceDetailPage, "Invoice Detail"),
});

const editInvoiceRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/invoices/$invoiceId/edit",
  component: withPageErrorBoundary(EditInvoicePage, "Edit Invoice"),
});

const teamRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/team",
  component: withPageErrorBoundary(TeamPage, "Team Management"),
});

const teamMemberRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/team/$memberId",
  component: withPageErrorBoundary(TeamMemberPage, "Team Member"),
});

const servicesRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/services",
  component: withPageErrorBoundary(ServicesPage, "Services"),
});

const expensesRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/expenses",
  component: withPageErrorBoundary(ExpensesPage, "Expenses"),
});

const calendarRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/calendar",
  component: withPageErrorBoundary(CalendarPage, "Calendar"),
});

const deliveryRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/delivery",
  component: withPageErrorBoundary(DeliveryPage, "Delivery Tracker"),
});

const reportsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/reports",
  component: withPageErrorBoundary(ReportsPage, "Reports & Analytics"),
});

const settingsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/settings",
  component: withPageErrorBoundary(SettingsPage, "Settings"),
});

// ---- Router ----

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    indexRoute,
    splashRoute,
    loginRoute,
    setupRoute,
    protectedRoute.addChildren([
      dashboardRoute,
      clientsRoute,
      clientProfileRoute,
      invoicesRoute,
      createInvoiceRoute,
      invoiceDetailRoute,
      editInvoiceRoute,
      teamRoute,
      teamMemberRoute,
      servicesRoute,
      expensesRoute,
      calendarRoute,
      deliveryRoute,
      reportsRoute,
      settingsRoute,
    ]),
  ]),
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
