import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import OnboardingPage from "@/pages/onboarding";
import Dashboard from "@/pages/dashboard";
import AddVisit from "@/pages/add-visit";
import CustomersPage from "@/pages/customers";
import CustomerProfile from "@/pages/customer-profile";
import SettingsPage from "@/pages/settings";
import SettingsServicesPage from "@/pages/settings-services";
import WhatsAppPage from "@/pages/whatsapp";
import MessagesPage from "@/pages/messages";
import TrashPage from "@/pages/trash";
import BillingPage from "@/pages/billing";
import SupportPage from "@/pages/support";
import { FaOilCan } from "react-icons/fa";

function AdminRoute({ component: Component }: { component: () => JSX.Element }) {
  const { user } = useAuth();
  if (user?.role !== "admin") return <Redirect to="/add-visit" />;
  return <Component />;
}

function AppRouter() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  return (
    <Switch>
      <Route path="/">{isAdmin ? <Dashboard /> : <Redirect to="/add-visit" />}</Route>
      <Route path="/add-visit" component={AddVisit} />
      <Route path="/customers/:id">{() => <AdminRoute component={CustomerProfile} />}</Route>
      <Route path="/customers">{() => <AdminRoute component={CustomersPage} />}</Route>
      <Route path="/settings/services">{() => <AdminRoute component={SettingsServicesPage} />}</Route>
      <Route path="/settings/whatsapp">{() => <AdminRoute component={WhatsAppPage} />}</Route>
      <Route path="/settings/messages">{() => <AdminRoute component={MessagesPage} />}</Route>
      <Route path="/settings/trash">{() => <AdminRoute component={TrashPage} />}</Route>
      <Route path="/settings/billing">{() => <AdminRoute component={BillingPage} />}</Route>
      <Route path="/settings">{() => <AdminRoute component={SettingsPage} />}</Route>
      <Route path="/support" component={SupportPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

const sidebarStyle: Record<string, string> = {
  "--sidebar-width": "16rem",
  "--sidebar-width-icon": "3rem",
};

function AuthenticatedApp() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)" }}>
        <div className="text-center space-y-4">
          <FaOilCan className="w-12 h-12 text-white mx-auto animate-oil-drop" />
          <Skeleton className="h-4 w-32 mx-auto bg-white/20" />
        </div>
      </div>
    );
  }

  if (!user) return <LoginPage />;

  if (user.role === "admin" && !user.onboardingComplete) return <OnboardingPage />;

  return (
    <SidebarProvider style={sidebarStyle as any}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-2 px-4 py-3 border-b" style={{ background: "linear-gradient(135deg, #004A99, #2E86C1)", minHeight: "56px" }}>
            <div className="flex items-center gap-3">
              <SidebarTrigger data-testid="button-sidebar-toggle" className="text-white/80 hover:text-white" />
              <div className="flex items-center gap-2">
                <FaOilCan className="w-5 h-5 text-white/90" />
                <h1 className="text-base font-bold text-white">{user.shopName || "نظام إدارة البنشر"}</h1>
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-auto bg-background">
            <AppRouter />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AuthenticatedApp />
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
