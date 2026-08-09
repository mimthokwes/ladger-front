import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import ProtectedRoute from "@/providers/ProtectedRoute";

import LoginPages from "@/pages/auth/LoginPages";
import RegisterPages from "@/pages/auth/RegisterPages";
import DashboardPages from "@/pages/DashboardPages";

// Providers
import LayoutProvider from "@/providers/LayoutProvider";
import GuestRoute from "@/providers/GuestRoute";
import WealthPages from "@/pages/WealthPages";
import InvestmentPages from "@/pages/InvestmentPages";
import DocumentsPages from "@/pages/DocumentPages";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/auth/login" element={<LoginPages />} />
          <Route path="/auth/register" element={<RegisterPages />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<LayoutProvider><Outlet /></LayoutProvider>}>
            <Route path="/dashboard" element={<DashboardPages />} />
            <Route path="/wealth" element={<WealthPages />} />
            <Route path="/investment" element={<InvestmentPages/>} />
            <Route path="/documents" element={<DocumentsPages/>} />

            {/* /wealth, /investment, /documents ditambahkan di sini juga */}
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

