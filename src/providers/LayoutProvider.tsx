// src/providers/LayoutProvider.tsx
import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import appLogo from "@/assets/screenshot-20260809-105119.png";
import { useAuth } from "@/context/AuthContext";
import { LogOut } from "lucide-react";
import { ReactLenis, type LenisRef } from "lenis/react";

export default function LayoutProvider({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const lenisRef = useRef<LenisRef>(null);

  // Reset scroll to top on route change
  useEffect(() => {
    lenisRef.current?.lenis?.scrollTo(0, { immediate: true });
  }, [location.pathname]);

  return (
    <div className="flex h-screen flex-col md:flex-row overflow-hidden bg-[#0d0a08]">
      {/* Sidebar (Desktop Sidebar + Mobile Bottom Nav) */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 relative min-w-0 h-full overflow-hidden">
        {/* Mobile Header Bar (< md) */}
        <header className="md:hidden flex h-13 items-center justify-between border-b border-[#2b2119] bg-[#14100a]/90 backdrop-blur-md px-4 py-2.5 flex-shrink-0 z-30">
          <NavLink to={user?.role === "admin" ? "/admin" : "/dashboard"} className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-[#1c1710] border border-[#2b2119]">
              <img
                src={appLogo}
                alt="Ladger Logo"
                className="h-full w-full object-cover object-center scale-[1.6]"
              />
            </div>
            <span className="font-bold text-sm text-[#f0c896]">
              {user?.role === "admin" ? "LADGER ADMIN" : "LADGER"}
            </span>
          </NavLink>

          <button
            onClick={logout}
            className="flex items-center gap-1 rounded-lg border border-[#2b2119] bg-[#1c1710] px-2.5 py-1 text-xs text-[#a89a8a] transition-colors hover:text-[#c23417]"
            title="Logout"
          >
            <LogOut size={13} />
            <span>Keluar</span>
          </button>
        </header>

        {/* Smooth Scrollable Main Area using Lenis */}
        <ReactLenis
          ref={lenisRef}
          className="flex-1 overflow-y-auto min-h-0 pb-20 md:pb-6"
          options={{
            lerp: 0.09,
            duration: 1.2,
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.5,
          }}
        >
          {children}
        </ReactLenis>
      </div>
    </div>
  );
}