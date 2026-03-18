import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Register from "@/pages/register";
import Display from "@/pages/display";
import AdminDashboard from "@/pages/admin/dashboard";
import Analytics from "@/pages/admin/analytics";
import Review from "@/pages/review";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/register" component={Register} />
      <Route path="/display" component={Display} />
      <Route path="/display/:counter" component={Display} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/analytics" component={Analytics} />
      <Route path="/review/:id" component={Review} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
