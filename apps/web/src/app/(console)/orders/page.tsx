"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

type Order = {
  id: string;
  status: string;
  poNumber: string | null;
  createdAt: string;
  items: { quantity: number; unitPriceCents: number; product: { name: string; sku: string } }[];
};

export default function OrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    apiFetch<Order[]>("/orders", { token })
      .then(setOrders)
      .catch((e: Error) => setError(e.message));
  }, [token]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-white">Orders</h1>
        <p className="text-sm text-slate-400">Orchestration record with line items and pipeline state.</p>
      </header>
      {error && <p className="text-sm text-rose-400">{error}</p>}
      <div className="space-y-3">
        {orders.length === 0 && <p className="text-sm text-slate-500">No orders yet.</p>}
        {orders.map((o) => (
          <div key={o.id} className="glass rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-slate-500">{o.id}</p>
                <p className="text-sm font-semibold text-white">{o.poNumber ?? "—"}</p>
              </div>
              <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-wide text-accent">
                {o.status}
              </span>
            </div>
            <ul className="mt-3 space-y-1 text-sm text-slate-300">
              {o.items.map((i) => (
                <li key={i.product.sku} className="flex justify-between gap-3">
                  <span>
                    {i.quantity}× {i.product.name}
                  </span>
                  <span className="text-slate-500">${((i.unitPriceCents * i.quantity) / 100).toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
