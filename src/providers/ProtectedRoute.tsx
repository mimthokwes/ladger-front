// src/routes/ProtectedRoute.tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    // Still waiting on the initial "/auth/me" check — don't redirect yet,
    // or an already-logged-in user would flash through /login on refresh.
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0d0a08] text-[#a89a8a]">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet />;
}

