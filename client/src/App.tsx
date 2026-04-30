import { useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import { useEffect } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Checkout from "./pages/Checkout";
import OrderStatus from "./pages/OrderStatus";
import Account from "./pages/Account";
import AdminPanel from "./pages/AdminPanel";
import FAQ from "./pages/FAQ";
import ActivationForm from "./pages/ActivationForm";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Contact from "./pages/Contact";
import { useAuth } from "./_core/hooks/useAuth";
import { getLoginUrl } from "./const";
import { Loader2, LogIn, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

// After OAuth login, check if we need to redirect to a saved returnPath
function ReturnPathRedirect() {
  const { user, loading } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (loading || !user) return;
    const returnPath = localStorage.getItem("keyzone_return_path");
    if (returnPath && location === "/") {
      localStorage.removeItem("keyzone_return_path");
      setLocation(returnPath);
    }
  }, [user, loading, location, setLocation]);

  return null;
}

function ProtectedRoute({ component: Component, requiredRole }: { component: React.ComponentType<any>; requiredRole?: string }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0e27]">
        <Loader2 className="animate-spin w-8 h-8 text-violet-400" />
      </div>
    );
  }
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
        <div className="text-center p-8 border border-dashed border-violet-500/30 rounded-2xl bg-[#0d1235] max-w-md mx-4">
          <div className="w-16 h-16 rounded-full bg-violet-500/10 flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-violet-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Нэвтрэх шаардлагатай</h2>
          <p className="text-gray-400 mb-6 text-sm">Энэ хуудсыг үзэхийн тулд нэвтэрнэ үү</p>
          <a href={getLoginUrl(window.location.pathname)}>
            <Button className="bg-violet-600 text-white hover:bg-violet-500 font-bold w-full">
              <LogIn className="w-4 h-4 mr-2" /> Нэвтрэх
            </Button>
          </a>
        </div>
      </div>
    );
  }
  if (requiredRole && user.role !== requiredRole) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
        <div className="text-center p-8 border border-dashed border-red-500/30 rounded-2xl bg-[#0d1235] max-w-md mx-4">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Хандах эрхгүй</h2>
          <p className="text-gray-400 mb-6 text-sm">Танд энэ хуудсыг үзэх эрх байхгүй байна</p>
          <a href="/">
            <Button className="bg-violet-600 text-white hover:bg-violet-500 font-bold w-full">
              Нүүр хуудас руу буцах
            </Button>
          </a>
        </div>
      </div>
    );
  }
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/product/:slug"} component={ProductDetail} />
      <Route path={"/checkout/:slug"} component={Checkout} />
      <Route path={"/order/:reference"} component={OrderStatus} />
      <Route path={"/activate/:reference"} component={() => <ProtectedRoute component={ActivationForm} />} />
      <Route path={"/account"} component={() => <ProtectedRoute component={Account} />} />
      <Route path={"/admin"} component={() => <ProtectedRoute component={AdminPanel} requiredRole="admin" />} />
      <Route path={"/faq"} component={FAQ} />
      <Route path={"/privacy"} component={PrivacyPolicy} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <ReturnPathRedirect />
          <div className="min-h-screen flex flex-col bg-[#0a0e27]">
            <Router />
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
