// src/components/Sidebar.tsx
import { NavLink } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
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
  { label: "Docs", path: "/documents", icon: FileText },
  { label: "Health", path: "/health", icon: HeartPulse },
  { label: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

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
      <aside className="hidden md:flex h-screen w-[68px] flex-shrink-0 flex-col items-center border-r border-[#2a2015] bg-[#14100a] py-4 z-40">
        {/* App Logo */}
        <NavLink
          to={user?.role === "admin" ? "/admin" : "/dashboard"}
          className="group relative mb-6 flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-[#1c1710] border border-[#2b2119] transition-all hover:border-[#e8a33d] shadow-md"
        >
          <img
            src={appLogo}
            alt="Ladger Logo"
            className="h-full w-full object-cover object-center scale-[1.6] transition-transform group-hover:scale-[1.75]"
          />
          <Tooltip label="Ladger Home" />
        </NavLink>

        <div className="mb-4 h-px w-8 bg-[#2a2015]" />

        {/* Main Top Navigation */}
        <nav className="flex flex-col items-center gap-2">
          {navItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                [
                  "group relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
                  isActive
                    ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                    : "text-neutral-500 hover:bg-[#1f1a11] hover:text-amber-300",
                ].join(" ")
              }
            >
              <Icon size={20} strokeWidth={2} />
              <Tooltip label={label} />
            </NavLink>
          ))}
        </nav>

        {/* Bottom Navigation: Settings & Logout */}
        <div className="mt-auto flex flex-col items-center gap-2">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              [
                "group relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
                isActive
                  ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                  : "text-neutral-500 hover:bg-[#1f1a11] hover:text-amber-300",
              ].join(" ")
            }
          >
            <Settings size={20} strokeWidth={2} />
            <Tooltip label="Settings" />
          </NavLink>

          <button
            onClick={handleLogout}
            className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-[#1f1a11] hover:text-red-400"
            title="Logout"
          >
            <LogOut size={18} strokeWidth={2} />
            <Tooltip label="Logout" />
          </button>
        </div>
      </aside>

      {/* ── MOBILE BOTTOM NAVIGATION BAR (Screens < md) ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-[#2b2119] bg-[#14100a]/95 backdrop-blur-lg px-2 pb-safe">
        {mobileNavItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              [
                "flex flex-col items-center justify-center gap-1 flex-1 py-1 text-[10px] font-medium transition-colors",
                isActive
                  ? "text-[#e8a33d]"
                  : "text-[#a89a8a] hover:text-[#f0c896]",
              ].join(" ")
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                    isActive ? "bg-[#e8a33d]/15 text-[#e8a33d]" : ""
                  }`}
                >
                  <Icon size={18} strokeWidth={isActive ? 2.5 : 1.75} />
                </div>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

function Tooltip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-[#2b2119] bg-[#1c1710] px-2.5 py-1 text-xs font-medium text-amber-300 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 z-50"
    >
      {label}
    </span>
  );
}
