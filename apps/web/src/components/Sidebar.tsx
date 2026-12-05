"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Cpu,
  Boxes,
  Truck,
  Users,
  CheckCircle,
  BarChart3,
  Bot,
  Shield,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Zap,
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, group: "operations" },
  { href: "/orders", label: "Orders", icon: ShoppingCart, group: "operations" },
  { href: "/catalog", label: "Catalog", icon: Package, group: "operations" },
  { href: "/production", label: "Production OS", icon: Cpu, group: "operations" },
  { href: "/inventory", label: "Inventory", icon: Boxes, group: "supply" },
  { href: "/fulfillment", label: "Fulfillment", icon: Truck, group: "supply" },
  { href: "/vendors", label: "Vendors", icon: Users, group: "supply" },
  { href: "/approvals", label: "Approvals", icon: CheckCircle, group: "control" },
  { href: "/governance", label: "Governance", icon: Shield, group: "control" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, group: "intelligence" },
  { href: "/ai", label: "AI Copilot", icon: Bot, group: "intelligence" },
];

const GROUPS: Record<string, string> = {
  operations: "Operations",
  supply: "Supply Chain",
  control: "Control",
  intelligence: "Intelligence",
};

export function Sidebar() {
  const { logout, organization, user } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const groupedNav = NAV.reduce<Record<string, typeof NAV>>((acc, item) => {
    acc[item.group] = [...(acc[item.group] ?? []), item];
    return acc;
  }, {});

  return (
    <aside
      className={`relative flex h-screen flex-col border-r border-white/10 bg-ink-900/90 backdrop-blur-xl transition-all duration-300 ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Logo */}
      <div className={`flex items-center gap-3 border-b border-white/10 px-4 py-5 ${collapsed ? "justify-center" : ""}`}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-teal-600 shadow-lg shadow-teal-500/30">
          <Zap className="h-4 w-4 text-ink-950" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">PrintOS</p>
            <p className="max-w-[120px] truncate text-xs text-slate-500">{organization?.name ?? "Workspace"}</p>
          </div>
        )}
      </div>

      {/* Nav groups */}
      <nav className="flex-1 overflow-y-auto py-4">
        {Object.entries(groupedNav).map(([group, items]) => (
          <div key={group} className="mb-4">
            {!collapsed && (
              <p className="mb-1 px-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600">
                {GROUPS[group]}
              </p>
            )}
            {items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex items-center gap-3 px-4 py-2.5 text-sm transition-all duration-150 ${
                    active
                      ? "bg-accent/10 text-accent"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                  } ${collapsed ? "justify-center" : ""}`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-accent" />
                  )}
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-accent" : ""}`} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {collapsed && (
                    <span className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded-lg bg-ink-800 px-2 py-1 text-xs text-white shadow-xl group-hover:block">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className={`border-t border-white/10 p-3 ${collapsed ? "flex justify-center" : ""}`}>
        {!collapsed && (
          <div className="mb-3 rounded-xl bg-white/5 px-3 py-2">
            <p className="truncate text-xs font-medium text-slate-200">{user?.name ?? user?.email}</p>
            <p className="truncate text-[10px] text-slate-500">{user?.email}</p>
          </div>
        )}
        <button
          onClick={logout}
          className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-400 transition hover:bg-danger/10 hover:text-danger ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && "Sign out"}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-ink-800 text-slate-400 shadow-lg transition hover:text-white"
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
    </aside>
  );
}
