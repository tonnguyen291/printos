"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

type Order = {
  id: string;
  status: string;
  poNumber: string | null;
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

export default function ProductionPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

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
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-white">Production OS</h1>
        <p className="text-sm text-slate-400">
          Kanban view over the canonical pipeline — the control plane for distributed print operations.
        </p>
      </header>
      {error && <p className="text-sm text-rose-400">{error}</p>}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {PIPELINE.filter((s) => s !== "DELIVERED").map((status) => (
          <div key={status} className="w-64 shrink-0 rounded-2xl border border-white/10 bg-ink-900/60 p-3">
            <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-wide text-slate-500">
              <span>{status.replaceAll("_", " ")}</span>
              <span className="text-white">{(columns.get(status) ?? []).length}</span>
            </div>
            <div className="space-y-2">
              {(columns.get(status) ?? []).map((o) => (
                <article key={o.id} className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
                  <p className="font-mono text-[11px] text-slate-400">{o.id.slice(0, 10)}…</p>
                  <p className="mt-1 text-sm font-medium text-white">{o.poNumber ?? "No PO"}</p>
                  <p className="mt-1 text-slate-500">
                    {o.items.map((i) => `${i.quantity}× ${i.product.name}`).join(", ")}
                  </p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Drag-and-drop and assignment engine come next; this board reads live order state from the API.
      </p>
    </div>
  );
}
