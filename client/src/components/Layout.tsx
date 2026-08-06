import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Building2,
  Zap,
  FolderGit2,
  Search,
  Network,
  ChevronRight,
  Menu,
  X,
  Wifi,
  WifiOff,
} from "lucide-react";
import { cn } from "../lib/utils";
import { useHealth } from "../hooks/useApi";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/people", label: "People", icon: Users },
  { to: "/companies", label: "Companies", icon: Building2 },
  { to: "/skills", label: "Skills", icon: Zap },
  { to: "/projects", label: "Projects", icon: FolderGit2 },
  { to: "/search", label: "Search", icon: Search },
];

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { data: health, isError } = useHealth();
  const dbOnline = !isError && health?.status === "ok";

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:relative z-50 flex flex-col h-full bg-bg-secondary border-r border-border-subtle",
          "transition-all duration-300 ease-in-out flex-shrink-0",
          collapsed ? "w-[68px]" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-border-subtle min-h-[64px]">
          <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-glow-sm">
            <Network className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in overflow-hidden">
              <p className="text-sm font-bold text-text-primary leading-tight">
                Network
              </p>
              <p className="text-xs text-text-muted leading-tight">Explorer</p>
            </div>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex ml-auto p-1.5 rounded-lg hover:bg-bg-hover text-text-muted hover:text-text-primary transition-colors"
          >
            <ChevronRight
              className={cn(
                "w-3.5 h-3.5 transition-transform duration-300",
                collapsed && "rotate-180",
              )}
            />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto no-scrollbar">
          {!collapsed && (
            <p className="section-title px-3 py-2 mt-2">Navigation</p>
          )}
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn("sidebar-item", isActive && "active")
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && (
                <span className="animate-fade-in truncate">{label}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* DB Status */}
        <div
          className={cn(
            "p-3 border-t border-border-subtle",
            collapsed ? "flex justify-center" : "",
          )}
        >
          <div
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-xl",
              dbOnline ? "bg-emerald-500/10" : "bg-red-500/10",
            )}
          >
            {dbOnline ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
            )}
            {!collapsed && (
              <div className="animate-fade-in">
                <p
                  className={cn(
                    "text-xs font-medium",
                    dbOnline ? "text-emerald-400" : "text-red-400",
                  )}
                >
                  {dbOnline ? "CognoDB Online" : "DB Offline"}
                </p>
                <p className="text-[10px] text-text-muted">
                  {dbOnline ? "Graph connected" : "Check credentials"}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-border-subtle bg-bg-secondary flex-shrink-0">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl hover:bg-bg-hover text-text-muted hover:text-text-primary transition-colors"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <Network className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold text-text-primary">
              Network Explorer
            </span>
          </div>
          <button
            onClick={() => navigate("/search")}
            className="ml-auto p-2 rounded-xl hover:bg-bg-hover text-text-muted hover:text-text-primary transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-6 animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
