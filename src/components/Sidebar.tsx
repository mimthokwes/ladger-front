import { NavLink } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@lib/toast";
import {
  LayoutDashboard,
  Wallet,
  TrendingUp,
  FileText,
  LogOut,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

// Order here is the order rendered top to bottom.
const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Wealth", path: "/wealth", icon: Wallet },
  { label: "Investment", path: "/investment", icon: TrendingUp },
  { label: "Documents", path: "/documents", icon: FileText },
];

export default function Sidebar() {
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success("Logout successfully");
  }
  return (
    <aside className="flex h-screen w-[68px] flex-col items-center border-r border-[#2a2015] bg-[#14100a] py-4">
      {/* Logo slot — left empty on purpose until a real logo is ready.
          It's still a NavLink so it's clickable and navigates home,
          and it still gets the same hover tooltip as the nav icons. */}
        <NavLink
          to="/"
          className="group relative mb-6 flex h-10 w-10 items-center justify-center rounded-xl bg-[#2a2015]"
        >
          <span className="sr-only">Ledger</span>
        </NavLink>

        <div className="mb-4 h-px w-8 bg-[#2a2015]" />

        <nav className="flex flex-col items-center gap-2">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                [
                  "group relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
                  isActive
                    ? "bg-amber-500/10 text-amber-400"
                    : "text-neutral-500 hover:bg-[#1f1a11] hover:text-amber-300",
                ].join(" ")
              }
            >
              <Icon size={20} strokeWidth={2} />
              <Tooltip label={label} />
            </NavLink>
          ))}
        </nav>

      <button 
      onClick={handleLogout}
      className="group absolute bottom-2 flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-[#1f1a11] hover:text-amber-300">
        <LogOut size={20} strokeWidth={2} />
        <Tooltip label={"Logout"} />
      </button>
      {/* Settings / logout intentionally left out for now, per request. */}
    </aside>
  );
}

/**
 * Small floating label shown only on hover (or keyboard focus) of its
 * parent. The parent must have `group relative` in its className for
 * this to position and reveal correctly.
 */
function Tooltip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-[#2a2015] bg-[#1c1710] px-2.5 py-1 text-xs font-medium text-amber-300 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {label}
    </span>
  );
}

