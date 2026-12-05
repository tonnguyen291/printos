"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatCard } from "@/components/StatCard";
import { ActivityFeed, FeedItem } from "@/components/ActivityFeed";
import { AIInsightCard, AIInsight } from "@/components/AIInsightCard";
import {
  ShoppingCart,
  Boxes,
  CheckCircle,
  AlertTriangle,
  Truck,
  Sparkles,
  RefreshCw,
} from "lucide-react";

type Summary = {
  activeOrders: number;
  inventorySkus: number;
  recentShipments: { id: string; label: string; status: string; at: string }[];
  pendingApprovals: number;
  delayedAlerts: number;
};

type ActivityRow = { id: string; type: string; message: string; createdAt: string };

type InsightsRes = {
  predictions: AIInsight[];
};

export default function DashboardPage() {
  const { token } = useAuth();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [activities, setActivities] = useState<ActivityRow[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!token) return;
    setLoading(true);
    Promise.all([
      apiFetch<Summary>("/dashboard/summary", { token }),
      apiFetch<ActivityRow[]>("/activities", { token }).catch(() => []),
      apiFetch<InsightsRes>("/ai/insights", { token }).catch(() => ({ predictions: [] })),
    ])
      .then(([s, a, i]) => {
        setSummary(s);
        setActivities(a ?? []);
        setInsights(i?.predictions ?? []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const feedItems: FeedItem[] = activities.slice(0, 15).map((a) => ({
    id: a.id,
    type: a.type,
    message: a.message,
    at: a.createdAt,
  }));

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Mission Control</p>
          <h1 className="mt-1 text-2xl font-bold text-white">Operational Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            Live signals for orders, inventory, fulfillment, and AI recommendations.
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:border-white/25 hover:bg-white/5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </header>

      {/* KPI Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Active Orders"
          value={summary?.activeOrders ?? "—"}
          hint="Not yet delivered"
          accentColor="accent"
          icon={<ShoppingCart className="h-4 w-4" />}
        />
        <StatCard
          title="Inventory SKUs"
          value={summary?.inventorySkus ?? "—"}
          hint="Across all warehouses"
          accentColor="info"
          icon={<Boxes className="h-4 w-4" />}
        />
        <StatCard
          title="Pending Approvals"
          value={summary?.pendingApprovals ?? "—"}
          hint="Awaiting customer review"
          accentColor="warning"
          icon={<CheckCircle className="h-4 w-4" />}
        />
        <StatCard
          title="Delay Alerts"
          value={summary?.delayedAlerts ?? "—"}
          hint="Stale production stages"
          accentColor="danger"
          trend={summary?.delayedAlerts ? (summary.delayedAlerts > 3 ? "up" : "neutral") : undefined}
          trendValue={summary?.delayedAlerts ? `${summary.delayedAlerts} flagged` : undefined}
          icon={<AlertTriangle className="h-4 w-4" />}
        />
      </div>

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Activity feed */}
        <section className="glass rounded-2xl p-5 lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <Truck className="h-4 w-4 text-slate-400" />
            Live Activity Feed
          </h2>
          <ActivityFeed items={feedItems} />
        </section>

        {/* AI Insights */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="h-4 w-4 text-accent" />
            AI Insights
          </h2>
          {insights.length === 0 && !loading && (
            <div className="glass rounded-xl p-4 text-center">
              <Sparkles className="mx-auto mb-2 h-6 w-6 text-accent/50" />
              <p className="text-sm text-slate-500">No alerts — operations look healthy.</p>
            </div>
          )}
          {insights.map((insight, i) => (
            <AIInsightCard key={i} insight={insight} />
          ))}
        </section>
      </div>

      {/* Recent Shipments */}
      <section className="glass rounded-2xl p-5">
        <h2 className="mb-4 text-sm font-semibold text-white">Recent Shipments</h2>
        {(summary?.recentShipments ?? []).length === 0 ? (
          <p className="text-sm text-slate-500">No recent shipments yet.</p>
        ) : (
          <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
            {(summary?.recentShipments ?? []).map((row) => (
              <div key={row.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-white">{row.label}</p>
                  <p className="text-xs text-slate-500">{new Date(row.at).toLocaleDateString()}</p>
                </div>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-xs uppercase tracking-wide text-info">
                  {row.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
