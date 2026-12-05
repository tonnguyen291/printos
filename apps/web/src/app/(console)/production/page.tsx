"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatusBadge } from "@/components/StatusBadge";
import { Cpu, Clock, User2, LayoutGrid, List } from "lucide-react";

type Order = {
  id: string;
  status: string;
  poNumber: string | null;
  assignedTo: string | null;
  slaDeadline: string | null;
  createdAt: string;
  items: { quantity: number; product: { name: string; sku: string } }[];
};

const PIPELINE: string[] = [
  "RECEIVED",
  "AI_VALIDATION",
  "PROOFING",
  "AWAITING_APPROVAL",
  "PRODUCTION",
  "FINISHING",
  "PACKAGING",
  "SHIPMENT",
  "DELIVERED",
];

function getSLARisk(order: Order): "none" | "medium" | "high" {
  const stageHours: Record<string, number> = {
    PRODUCTION: 48,
    FINISHING: 24,
    PACKAGING: 12,
    PROOFING: 48,
    AWAITING_APPROVAL: 72,
  };
  const maxHours = stageHours[order.status];
  if (!maxHours) return "none";
  const hoursInStage = (Date.now() - new Date(order.createdAt).getTime()) / 3600000;
  if (hoursInStage > maxHours * 1.5) return "high";
  if (hoursInStage > maxHours) return "medium";
  return "none";
}

function timeInStage(createdAt: string) {
  const hrs = Math.floor((Date.now() - new Date(createdAt).getTime()) / 3600000);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d ${hrs % 24}h`;
}

export default function ProductionPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"kanban" | "list">("kanban");

  useEffect(() => {
    if (!token) return;
    apiFetch<Order[]>("/orders", { token })
      .then(setOrders)
      .catch((e: Error) => setError(e.message));
  }, [token]);

  const columns = useMemo(() => {
    const map = new Map<string, Order[]>();
    PIPELINE.forEach((s) => map.set(s, []));
    for (const o of orders) {
      const bucket = map.get(o.status) ?? [];
      bucket.push(o);
      map.set(o.status, bucket);
    }
    return map;
  }, [orders]);

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Operations</p>
          <h1 className="mt-1 text-2xl font-bold text-white">Production OS</h1>
          <p className="mt-1 text-sm text-slate-400">
            Live pipeline across 9 stages with SLA risk signals and operator assignment.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("kanban")}
            className={`rounded-lg p-2 transition ${view === "kanban" ? "bg-accent/20 text-accent" : "text-slate-400 hover:text-white"}`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView("list")}
            className={`rounded-lg p-2 transition ${view === "list" ? "bg-accent/20 text-accent" : "text-slate-400 hover:text-white"}`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </header>

      {error && <p className="text-sm text-danger">{error}</p>}

      {/* SLA summary */}
      {orders.length > 0 && (
        <div className="flex gap-3">
          {["high", "medium"].map((level) => {
            const count = orders.filter((o) => getSLARisk(o) === level).length;
            return count > 0 ? (
              <div
                key={level}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
                  level === "high" ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {count} {level === "high" ? "high" : "medium"} SLA risk
              </div>
            ) : null;
          })}
        </div>
      )}

      {view === "kanban" ? (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {PIPELINE.filter((s) => s !== "DELIVERED").map((status) => {
            const stageOrders = columns.get(status) ?? [];
            return (
              <div
                key={status}
                className="w-64 shrink-0 rounded-2xl border border-white/10 bg-ink-900/60 p-3"
              >
                <div className="mb-3 flex items-center justify-between">
                  <StatusBadge status={status} />
                  <span className="text-xs font-semibold text-slate-400">{stageOrders.length}</span>
                </div>
                <div className="space-y-2">
                  {stageOrders.map((o) => {
                    const risk = getSLARisk(o);
                    return (
                      <article
                        key={o.id}
                        className={`rounded-xl border p-3 text-xs transition ${
                          risk === "high"
                            ? "border-danger/30 bg-danger/5"
                            : risk === "medium"
                              ? "border-warning/30 bg-warning/5"
                              : "border-white/10 bg-white/5"
                        }`}
                      >
                        <p className="font-mono text-[10px] text-slate-600">{o.id.slice(0, 10)}…</p>
                        <p className="mt-1 font-semibold text-white">{o.poNumber ?? "No PO"}</p>
                        <p className="mt-1 text-slate-400">
                          {o.items.map((i) => `${i.quantity}× ${i.product.name}`).join(", ")}
                        </p>
                        <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-600">
                          <Clock className="h-3 w-3" />
                          {timeInStage(o.createdAt)}
                          {o.assignedTo && (
                            <>
                              <User2 className="ml-1 h-3 w-3" />
                              <span className="truncate">{o.assignedTo}</span>
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                  {stageOrders.length === 0 && (
                    <p className="py-4 text-center text-xs text-slate-700">Empty</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {orders.map((o) => {
            const risk = getSLARisk(o);
            return (
              <div
                key={o.id}
                className={`glass rounded-xl px-5 py-4 ${
                  risk === "high" ? "border-danger/20" : risk === "medium" ? "border-warning/20" : ""
                }`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs text-slate-600">{o.id.slice(0, 10)}…</span>
                  <span className="font-semibold text-white">{o.poNumber ?? "No PO"}</span>
                  <StatusBadge status={o.status} />
                  {risk !== "none" && (
                    <span className={`flex items-center gap-1 text-xs ${risk === "high" ? "text-danger" : "text-warning"}`}>
                      <Clock className="h-3 w-3" /> {risk} SLA risk
                    </span>
                  )}
                  <span className="ml-auto text-xs text-slate-600">{timeInStage(o.createdAt)} in stage</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-slate-600">
        <Cpu className="mr-1 inline h-3 w-3" />
        SLA risk is computed from time-in-stage heuristics. Connect telemetry for model-backed predictions.
      </p>
    </div>
  );
}
