// src/routes/GuestRoute.tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

// Guards routes that should only be visible to users who are NOT logged in
// (login, register). If already authenticated, bounce to the dashboard.
export default function GuestRoute() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0d0a08] text-[#a89a8a]">
        Loading...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={user?.role === "admin" ? "/admin" : "/dashboard"} replace />;
  }

  return <Outlet />;
}