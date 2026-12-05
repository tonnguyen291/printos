"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatCard } from "@/components/StatCard";
import { BarChart3, TrendingUp, Users, Package, Award } from "lucide-react";

type OperationalData = {
  slaCompliance: number;
  totalOrders: number;
  delivered: number;
  delayedOrders: number;
  activeVendors: number;
  stageCounts: { stage: string; count: number }[];
};

type FinancialData = {
  totalRevenueCents: number;
  avgOrderCents: number;
  turnoverRate: number;
  estimatedMarginPct: number;
  fulfillmentCostPct: number;
};

type CustomerData = {
  totalOrders: number;
  avgDaysBetweenOrders: number;
  topProducts: { product: { name: string; sku: string } | undefined; totalQty: number }[];
  portalAdoptionPct: number;
  supportTicketReductionPct: number;
};

type Tab = "operational" | "financial" | "customer";

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="h-2 w-full rounded-full bg-white/10">
      <div
        className={`h-2 rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default function AnalyticsPage() {
  const { token } = useAuth();
  const [tab, setTab] = useState<Tab>("operational");
  const [operational, setOperational] = useState<OperationalData | null>(null);
  const [financial, setFinancial] = useState<FinancialData | null>(null);
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    apiFetch<OperationalData>("/analytics/operational", { token }).then(setOperational).catch(() => {});
    apiFetch<FinancialData>("/analytics/financial", { token }).then(setFinancial).catch(() => {});
    apiFetch<CustomerData>("/analytics/customer", { token }).then(setCustomer).catch(() => {});
  }, [token]);

  const TABS: { key: Tab; label: string; icon: typeof BarChart3 }[] = [
    { key: "operational", label: "Operational", icon: BarChart3 },
    { key: "financial", label: "Financial", icon: TrendingUp },
    { key: "customer", label: "Customer", icon: Users },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Intelligence</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Analytics Engine</h1>
        <p className="mt-1 text-sm text-slate-400">
          Operational SLA compliance, financial performance, and customer behavior intelligence.
        </p>
      </header>

      {error && <p className="text-sm text-danger">{error}</p>}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-1">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 rounded-t-lg px-4 py-2.5 text-sm transition ${
              tab === key ? "border-b-2 border-accent font-semibold text-accent" : "text-slate-400 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {/* Operational */}
      {tab === "operational" && operational && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard title="SLA Compliance" value={`${operational.slaCompliance}%`} hint="Orders delivered on time" accentColor={operational.slaCompliance >= 90 ? "success" : operational.slaCompliance >= 70 ? "warning" : "danger"} />
            <StatCard title="Total Orders" value={operational.totalOrders} hint="All time" accentColor="info" />
            <StatCard title="Delivered" value={operational.delivered} hint="Completed" accentColor="success" icon={<Award className="h-4 w-4" />} />
            <StatCard title="Delayed" value={operational.delayedOrders} hint="Stale in production" accentColor={operational.delayedOrders > 0 ? "danger" : "success"} />
          </div>

          <section className="glass rounded-2xl p-5">
            <h2 className="mb-4 text-sm font-semibold text-white">Pipeline distribution</h2>
            <div className="space-y-3">
              {operational.stageCounts.map(({ stage, count }) => (
                <div key={stage}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-slate-400">{stage.replace(/_/g, " ")}</span>
                    <span className="font-mono font-semibold text-white">{count}</span>
                  </div>
                  <Bar value={count} max={Math.max(...operational.stageCounts.map((s) => s.count), 1)} color="bg-accent" />
                </div>
              ))}
              {operational.stageCounts.length === 0 && (
                <p className="text-sm text-slate-500">No active orders in pipeline.</p>
              )}
            </div>
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="glass rounded-2xl p-5">
              <h2 className="mb-1 text-sm font-semibold text-white">SLA Performance</h2>
              <div className="mt-4">
                <div className="flex items-end gap-3">
                  <span className={`text-5xl font-bold ${operational.slaCompliance >= 90 ? "text-success" : operational.slaCompliance >= 70 ? "text-warning" : "text-danger"}`}>
                    {operational.slaCompliance}%
                  </span>
                  <span className="mb-1 text-sm text-slate-400">compliance rate</span>
                </div>
                <div className="mt-3 h-3 w-full rounded-full bg-white/10">
                  <div
                    className={`h-3 rounded-full ${operational.slaCompliance >= 90 ? "bg-success" : operational.slaCompliance >= 70 ? "bg-warning" : "bg-danger"}`}
                    style={{ width: `${operational.slaCompliance}%`, transition: "width 1s ease-out" }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">Target: 95%</p>
              </div>
            </section>
            <section className="glass rounded-2xl p-5">
              <h2 className="mb-4 text-sm font-semibold text-white">Active vendors</h2>
              <p className="text-5xl font-bold text-info">{operational.activeVendors}</p>
              <p className="mt-1 text-sm text-slate-400">vendors in network</p>
            </section>
          </div>
        </div>
      )}

      {/* Financial */}
      {tab === "financial" && financial && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Revenue" value={`$${(financial.totalRevenueCents / 100).toLocaleString()}`} hint="All time" accentColor="success" icon={<TrendingUp className="h-4 w-4" />} />
            <StatCard title="Avg Order Value" value={`$${(financial.avgOrderCents / 100).toFixed(2)}`} hint="Per order item" accentColor="accent" />
            <StatCard title="Est. Margin" value={`${financial.estimatedMarginPct}%`} hint="Gross margin estimate" accentColor="info" />
            <StatCard title="Inventory Turnover" value={`${financial.turnoverRate}%`} hint="Reserved / Total stock" accentColor="warning" />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="glass rounded-2xl p-5">
              <h2 className="mb-4 text-sm font-semibold text-white">Cost structure</h2>
              <div className="space-y-4">
                {[
                  { label: "Estimated margin", value: financial.estimatedMarginPct, color: "bg-success" },
                  { label: "Fulfillment cost", value: financial.fulfillmentCostPct, color: "bg-warning" },
                  { label: "Other costs", value: 100 - financial.estimatedMarginPct - financial.fulfillmentCostPct, color: "bg-slate-600" },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-slate-400">{item.label}</span>
                      <span className="font-semibold text-white">{item.value}%</span>
                    </div>
                    <Bar value={item.value} max={100} color={item.color} />
                  </div>
                ))}
              </div>
            </section>
            <section className="glass rounded-2xl p-5">
              <h2 className="mb-4 text-sm font-semibold text-white">Revenue summary</h2>
              <div className="space-y-3">
                <div className="flex justify-between rounded-xl bg-white/[0.04] px-4 py-3">
                  <span className="text-sm text-slate-400">Total revenue</span>
                  <span className="font-semibold text-white">${(financial.totalRevenueCents / 100).toLocaleString()}</span>
                </div>
                <div className="flex justify-between rounded-xl bg-white/[0.04] px-4 py-3">
                  <span className="text-sm text-slate-400">Avg order</span>
                  <span className="font-semibold text-white">${(financial.avgOrderCents / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between rounded-xl bg-white/[0.04] px-4 py-3">
                  <span className="text-sm text-slate-400">Inventory turnover</span>
                  <span className="font-semibold text-white">{financial.turnoverRate}%</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Customer */}
      {tab === "customer" && customer && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Orders" value={customer.totalOrders} hint="All time" accentColor="info" />
            <StatCard title="Avg Days Between Orders" value={customer.avgDaysBetweenOrders > 0 ? `${customer.avgDaysBetweenOrders}d` : "—"} hint="Reorder frequency" accentColor="accent" />
            <StatCard title="Portal Adoption" value={`${customer.portalAdoptionPct}%`} hint="Self-service rate" accentColor="success" icon={<Users className="h-4 w-4" />} />
            <StatCard title="Ticket Reduction" value={`${customer.supportTicketReductionPct}%`} hint="vs. pre-portal baseline" accentColor="violet" />
          </div>

          <section className="glass rounded-2xl p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
              <Package className="h-4 w-4 text-accent" /> Top Products by Volume
            </h2>
            {customer.topProducts.length === 0 ? (
              <p className="text-sm text-slate-500">No order history yet.</p>
            ) : (
              <div className="space-y-3">
                {customer.topProducts.map((tp, i) => (
                  <div key={i}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-slate-300">{tp.product?.name ?? "Unknown product"}</span>
                      <span className="font-mono font-semibold text-white">{tp.totalQty} units</span>
                    </div>
                    <Bar
                      value={tp.totalQty}
                      max={customer.topProducts[0]?.totalQty ?? 1}
                      color={i === 0 ? "bg-accent" : i === 1 ? "bg-info" : "bg-violet"}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
