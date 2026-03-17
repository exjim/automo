import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { I18nProvider } from "@/lib/i18n";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Register from "@/pages/register";
import Login from "@/pages/login";
import InquiryPage from "@/pages/inquiry";
import InquirySuccess from "@/pages/inquiry-success";
import MyDashboard from "@/pages/my-dashboard";
import InquiryDetail from "@/pages/inquiry-detail";
import ServiceDetail from "@/pages/service-detail";
import ServiceInquiry from "@/pages/service-inquiry";
import AdminLogin from "@/pages/admin-login";
import Dashboard from "@/pages/dashboard";
import About from "@/pages/about";
import Collaboration from "@/pages/collaboration";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/about" component={About} />
      <Route path="/collaboration" component={Collaboration} />
      <Route path="/register" component={Register} />
      <Route path="/login" component={Login} />
      <Route path="/inquiry/success" component={InquirySuccess} />
      <Route path="/inquiry/:companyId" component={InquiryPage} />
      <Route path="/services/:serviceId" component={ServiceDetail} />
      <Route path="/service-inquiry/:serviceId" component={ServiceInquiry} />
      <Route path="/my-dashboard" component={MyDashboard} />
      <Route path="/my-dashboard/inquiry/:id">{() => <InquiryDetail mode="company" />}</Route>
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/inquiry/:id">{() => <InquiryDetail mode="admin" />}</Route>
      <Route path="/dashboard" component={Dashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <I18nProvider>
          <Toaster />
          <Router />
        </I18nProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
