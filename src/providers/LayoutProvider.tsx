// src/providers/LayoutProvider.tsx
import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import appLogo from "@/assets/screenshot-20260809-105119.png";
import { useAuth } from "@/context/AuthContext";
import { LogOut } from "lucide-react";
import { ReactLenis, type LenisRef } from "lenis/react";

import FluidGlassBackground from "@/components/FluidGlassBackground";

export default function LayoutProvider({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const lenisRef = useRef<LenisRef>(null);

  // Reset scroll to top on route change
  useEffect(() => {
    lenisRef.current?.lenis?.scrollTo(0, { immediate: true });
  }, [location.pathname]);

  return (
    <div className="relative flex h-screen flex-col md:flex-row overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      {/* ── Ambient Floating Fluid Mesh Ornaments (ReactBits Fluid Glass Physics) ── */}
      <FluidGlassBackground />

      {/* Sidebar (Desktop Sidebar + Mobile Bottom Nav) */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 relative min-w-0 h-full overflow-hidden z-10">
        {/* Mobile Header Bar (< md) with Liquid Glass */}
        <header className="md:hidden flex h-14 items-center justify-between border-b border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-xl px-4 py-2.5 flex-shrink-0 z-30 shadow-md">
          <NavLink to={user?.role === "admin" ? "/admin" : "/dashboard"} className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] shadow-sm group-hover:border-[var(--accent)] transition-colors">
              <img
                src={appLogo}
                alt="Ladger Logo"
                className="h-full w-full object-cover object-center scale-[1.6]"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xs tracking-wider text-[var(--text-h)]">
                {user?.role === "admin" ? "LADGER ADMIN" : "LADGER"}
              </span>
              <span className="text-[8px] uppercase tracking-widest text-[var(--accent)] font-semibold">
                Personal Suite
              </span>
            </div>
          </NavLink>

          <button
            onClick={logout}
            className="flex items-center gap-1 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3 py-1.5 text-xs text-neutral-400 transition-all hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30"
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