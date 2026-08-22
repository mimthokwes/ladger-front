// src/components/Sidebar.tsx
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { toast } from "@lib/toast";
import appLogo from "@/assets/screenshot-20260809-105119.png";
import {
  LayoutDashboard,
  Wallet,
  TrendingUp,
  FileText,
  HeartPulse,
  Settings,
  LogOut,
  Shield,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

const TOP_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Wealth", path: "/wealth", icon: Wallet },
  { label: "Invest", path: "/investment", icon: TrendingUp },
  { label: "Health", path: "/health", icon: HeartPulse },
  { label: "Docs", path: "/documents", icon: FileText },
  { label: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { liquidGlassEnabled, navAnimationType } = useSettings();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success("Logout successfully");
  };

  const navItems =
    user?.role === "admin"
      ? [{ label: "Admin Portal", path: "/admin", icon: Shield }]
      : TOP_NAV_ITEMS.filter((item) => item.path !== "/settings");

  const mobileNavItems =
    user?.role === "admin"
      ? [
          { label: "Admin", path: "/admin", icon: Shield },
          { label: "Settings", path: "/settings", icon: Settings },
        ]
      : TOP_NAV_ITEMS;

  return (
    <>
      {/* ── DESKTOP SIDEBAR (md and up) ── */}
      <aside className="hidden md:flex h-screen w-[72px] flex-shrink-0 flex-col items-center border-r border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-xl py-4.5 z-40 shadow-2xl transition-all">
        {/* App Logo with Specular Glass Glow */}
        <NavLink
          to={user?.role === "admin" ? "/admin" : "/dashboard"}
          className="group relative mb-6 flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] transition-all hover:border-[var(--accent)] hover:shadow-[0_0_20px_-3px_var(--accent-glow)] shadow-md"
        >
          <img
            src={appLogo}
            alt="Ladger Logo"
            className="h-full w-full object-cover object-center scale-[1.6] transition-transform duration-300 group-hover:scale-[1.8]"
          />
          <Tooltip label="Ladger Home" />
        </NavLink>

        <div className="mb-4 h-px w-8 bg-[var(--glass-border)] opacity-60" />

        {/* Main Top Navigation */}
        <nav className="flex flex-col items-center gap-2.5">
          {navItems.map(({ label, path, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <NavLink
                key={path}
                to={path}
                className={[
                  "group relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200",
                  isActive
                    ? "bg-[var(--accent-bg)] text-[var(--accent)] border border-[var(--accent-border)] shadow-[0_0_16px_-2px_var(--accent-glow)] font-bold scale-105"
                    : "text-neutral-400 hover:bg-[var(--glass-bg-hover)] hover:text-[var(--text-h)] hover:scale-105",
                ].join(" ")}
              >
                <Icon size={20} strokeWidth={isActive ? 2.25 : 1.75} className="transition-transform duration-200 group-hover:scale-110" />
                {isActive && liquidGlassEnabled && (
                  <span className="absolute -left-[14px] top-1/2 -translate-y-1/2 w-1.5 h-5 rounded-r-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]" />
                )}
                <Tooltip label={label} />
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Navigation: Settings & Logout */}
        <div className="mt-auto flex flex-col items-center gap-2.5">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              [
                "group relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200",
                isActive
                  ? "bg-[var(--accent-bg)] text-[var(--accent)] border border-[var(--accent-border)] shadow-[0_0_16px_-2px_var(--accent-glow)] font-bold scale-105"
                  : "text-neutral-400 hover:bg-[var(--glass-bg-hover)] hover:text-[var(--text-h)] hover:scale-105",
              ].join(" ")
            }
          >
            <Settings size={20} strokeWidth={location.pathname === "/settings" ? 2.25 : 1.75} />
            {location.pathname === "/settings" && liquidGlassEnabled && (
              <span className="absolute -left-[14px] top-1/2 -translate-y-1/2 w-1.5 h-5 rounded-r-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]" />
            )}
            <Tooltip label="Settings" />
          </NavLink>

          <button
            onClick={handleLogout}
            className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-neutral-400 transition-all duration-200 hover:bg-red-500/10 hover:text-red-400 hover:scale-105"
            title="Logout"
          >
            <LogOut size={18} strokeWidth={1.75} />
            <Tooltip label="Logout" />
          </button>
        </div>
      </aside>

      {/* ── MOBILE LIQUID GLASS BOTTOM NAVIGATION BAR (< md) ── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 px-2.5 pb-2 pointer-events-none">
        <nav
          className={[
            "pointer-events-auto flex h-[62px] items-center justify-around rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-xl px-1.5 shadow-[0_12px_32px_0_rgba(0,0,0,0.6)] transition-all duration-300",
            liquidGlassEnabled ? "border-t-[var(--glass-border-top)]" : "bg-[#140f0a]",
          ].join(" ")}
          style={{
            boxShadow: liquidGlassEnabled
              ? "0 12px 32px 0 rgba(0,0,0,0.6), inset 0 1px 1.5px 0 rgba(255,255,255,0.2)"
              : "0 8px 24px 0 rgba(0,0,0,0.7)",
          }}
        >
          {mobileNavItems.map(({ label, path, icon: Icon }) => {
            const isActive = location.pathname === path;

            return (
              <NavLink
                key={path}
                to={path}
                className="relative flex flex-col items-center justify-center flex-1 py-1.5 px-1 transition-all duration-200 z-10 select-none group"
              >
                {/* Active Indicator Background */}
                {isActive && (
                  <div
                    className={[
                      "absolute inset-x-1 inset-y-1 rounded-xl transition-all",
                      liquidGlassEnabled && navAnimationType === "droplet"
                        ? "liquid-droplet"
                        : isActive
                        ? "bg-[var(--accent-bg)] border border-[var(--accent-border)] rounded-xl"
                        : "",
                    ].join(" ")}
                  />
                )}

                {/* Nav Item Content */}
                <div
                  className={[
                    "relative z-10 flex flex-col items-center justify-center gap-0.5 transition-transform duration-200",
                    isActive ? "scale-105 text-[var(--accent)]" : "text-neutral-400 group-hover:text-[var(--text-h)]",
                  ].join(" ")}
                >
                  <div
                    className={[
                      "flex h-6 w-6 items-center justify-center transition-all duration-200",
                      isActive ? "scale-110 drop-shadow-[0_2px_8px_var(--accent-glow)]" : "",
                    ].join(" ")}
                  >
                    <Icon size={18} strokeWidth={isActive ? 2.5 : 1.75} />
                  </div>
                  <span
                    className={[
                      "text-[9.5px] font-semibold tracking-tight transition-colors duration-200",
                      isActive ? "text-[var(--accent)] font-bold" : "text-neutral-400",
                    ].join(" ")}
                  >
                    {label}
                  </span>
                </div>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </>
  );
}

function Tooltip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-[var(--text-h)] opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 z-50"
    >
      {label}
    </span>
  );
}

