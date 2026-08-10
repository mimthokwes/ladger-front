import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom";

import ProtectedRoute from "@/providers/ProtectedRoute";
import AdminRoute from "@/providers/AdminRoute";
import UserRoute from "@/providers/UserRoute";
import GuestRoute from "@/providers/GuestRoute";
import LayoutProvider from "@/providers/LayoutProvider";
import { useAuth } from "@/context/AuthContext";

import LandingPages from "@/pages/LandingPages";
import LoginPages from "@/pages/auth/LoginPages";
import RegisterPages from "@/pages/auth/RegisterPages";
import DashboardPages from "@/pages/DashboardPages";
import WealthPages from "@/pages/WealthPages";
import InvestmentPages from "@/pages/InvestmentPages";
import DocumentsPages from "@/pages/DocumentPages";
import HealthPages from "@/pages/HealthPages";
import SettingsPages from "@/pages/SettingsPages";
import AdminPages from "@/pages/AdminPages";

function HomeRoute() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0d0a08] text-[#a89a8a]">
        Loading Ladger...
      </div>
    );
  }

  // If already authenticated, redirect straight to dashboard or admin portal
  if (isAuthenticated) {
    if (user?.role === "admin") {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  // If guest, show the landing page
  return <LandingPages />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Homepage: Landing page for guests, Auto-redirect for logged-in users */}
        <Route path="/" element={<HomeRoute />} />

        {/* Guest Routes (Login & Register) */}
        <Route element={<GuestRoute />}>
          <Route path="/auth/login" element={<LoginPages />} />
          <Route path="/auth/register" element={<RegisterPages />} />
        </Route>

        {/* Protected User & Admin Routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            element={
              <LayoutProvider>
                <Outlet />
              </LayoutProvider>
            }
          >
            {/* Standard User Features (Admins automatically bounced to /admin) */}
            <Route element={<UserRoute />}>
              <Route path="/dashboard" element={<DashboardPages />} />
              <Route path="/wealth" element={<WealthPages />} />
              <Route path="/investment" element={<InvestmentPages />} />
              <Route path="/documents" element={<DocumentsPages />} />
              <Route path="/health" element={<HealthPages />} />
            </Route>

            {/* Shared Profile/Settings */}
            <Route path="/settings" element={<SettingsPages />} />

            {/* Admin Exclusive Portal */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminPages />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

