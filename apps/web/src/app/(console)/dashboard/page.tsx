"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

type Summary = {
  activeOrders: number;
  inventorySkus: number;
  recentShipments: { id: string; label: string; status: string; at: string }[];
  pendingApprovals: number;
  delayedAlerts: number;
};

export default function DashboardPage() {
  const { token } = useAuth();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    apiFetch<Summary>("/dashboard/summary", { token })
      .then(setSummary)
      .catch((e: Error) => setError(e.message));
  }, [token]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-white">Operational dashboard</h1>
        <p className="text-sm text-slate-400">
          Live signals for orders, inventory, and fulfillment — aligned to orchestration-first workflows.
        </p>
      </header>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      <div className="grid gap-4 md:grid-cols-3">
        <Metric title="Active orders" value={summary?.activeOrders ?? "—"} hint="Not delivered" />
        <Metric title="Inventory SKUs" value={summary?.inventorySkus ?? "—"} hint="Across warehouses" />
        <Metric title="Pending approvals" value={summary?.pendingApprovals ?? "—"} hint="Awaiting customer" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="glass rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white">Recent shipments</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            {(summary?.recentShipments ?? []).length === 0 && (
              <li className="text-slate-500">No recent movement yet.</li>
            )}
            {(summary?.recentShipments ?? []).map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-3">
                <span>{row.label}</span>
                <span className="text-xs uppercase tracking-wide text-slate-500">{row.status}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="glass rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white">Risk signals</h2>
          <p className="mt-2 text-sm text-slate-400">
            Stale production stages (demo heuristic):{" "}
            <span className="font-mono text-accent">{summary?.delayedAlerts ?? "—"}</span> orders flagged.
          </p>
          <p className="mt-4 text-xs text-slate-500">
            Replace heuristics with model-backed SLA predictions as telemetry matures.
          </p>
        </section>
      </div>
    </div>
  );
}

function Metric({ title, value, hint }: { title: string; value: string | number; hint: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="text-xs uppercase tracking-wide text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </div>
  );
}
