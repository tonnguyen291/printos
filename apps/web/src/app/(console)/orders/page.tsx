"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatusBadge } from "@/components/StatusBadge";
import { Modal } from "@/components/Modal";
import { ShoppingCart, Plus, Filter } from "lucide-react";

type Order = {
  id: string;
  status: string;
  poNumber: string | null;
  costCenter: string | null;
  createdAt: string;
  items: { quantity: number; unitPriceCents: number; product: { name: string; sku: string } }[];
};

type Product = { id: string; name: string; sku: string; basePriceCents: number };

const STATUS_TABS = ["ALL", "RECEIVED", "AI_VALIDATION", "PRODUCTION", "AWAITING_APPROVAL", "SHIPMENT", "DELIVERED"];

export default function OrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ poNumber: "", costCenter: "", productId: "", quantity: "1" });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    if (!token) return;
    apiFetch<Order[]>("/orders", { token }).then(setOrders).catch((e: Error) => setError(e.message));
    apiFetch<Product[]>("/products", { token }).then(setProducts).catch(() => {});
  };

  useEffect(() => { load(); }, [token]); // eslint-disable-line

  const filtered = statusFilter === "ALL" ? orders : orders.filter((o) => o.status === statusFilter);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const created = await apiFetch<Order>("/orders", {
        token,
        method: "POST",
        body: JSON.stringify({
          poNumber: form.poNumber || undefined,
          costCenter: form.costCenter || undefined,
          items: [{ productId: form.productId, quantity: parseInt(form.quantity) }],
        }),
      });
      setOrders((prev) => [created, ...prev]);
      setCreateOpen(false);
      setForm({ poNumber: "", costCenter: "", productId: "", quantity: "1" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setCreating(false);
    }
  }

  const total = (o: Order) =>
    o.items.reduce((s, i) => s + i.unitPriceCents * i.quantity, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Ordering</p>
          <h1 className="mt-1 text-2xl font-bold text-white">Orders</h1>
          <p className="mt-1 text-sm text-slate-400">Full orchestration record with line items, pipeline state, and activity trail.</p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-teal-200"
        >
          <Plus className="h-4 w-4" /> New order
        </button>
      </header>

      {error && <p className="text-sm text-danger">{error}</p>}

      {/* Status tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto">
        <Filter className="h-4 w-4 shrink-0 text-slate-500" />
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs transition ${statusFilter === s ? "bg-accent/20 font-medium text-accent" : "text-slate-400 hover:text-white"}`}
          >
            {s === "ALL" ? "All" : s.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {/* Orders list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <ShoppingCart className="h-10 w-10 text-slate-600" />
            <p className="text-sm text-slate-500">
              {orders.length === 0 ? "No orders yet. Place your first order." : "No orders in this stage."}
            </p>
          </div>
        )}
        {filtered.map((o) => (
          <div key={o.id} className="glass card-hover rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-slate-600">{o.id}</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <p className="text-sm font-semibold text-white">{o.poNumber ?? "No PO"}</p>
                  {o.costCenter && <p className="text-xs text-slate-500">• {o.costCenter}</p>}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-sm font-semibold text-white">${(total(o) / 100).toFixed(2)}</p>
                <StatusBadge status={o.status} />
              </div>
            </div>
            <ul className="mt-3 space-y-1">
              {o.items.map((i, idx) => (
                <li key={idx} className="flex items-center justify-between text-sm text-slate-300">
                  <span>{i.quantity}× {i.product.name}</span>
                  <span className="text-slate-500">${((i.unitPriceCents * i.quantity) / 100).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-600">
              {new Date(o.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>
          </div>
        ))}
      </div>

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New order" size="md">
        <form onSubmit={onCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-slate-500">PO Number</label>
              <input
                value={form.poNumber}
                onChange={(e) => setForm((f) => ({ ...f, poNumber: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring"
                placeholder="PO-2024-001"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Cost Center</label>
              <input
                value={form.costCenter}
                onChange={(e) => setForm((f) => ({ ...f, costCenter: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring"
                placeholder="MKTG-001"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Product *</label>
            <select
              required
              value={form.productId}
              onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none"
            >
              <option value="">Select product…</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ${(p.basePriceCents / 100).toFixed(2)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Quantity</label>
            <input
              type="number"
              min="1"
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="w-full rounded-xl bg-accent py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-teal-200 disabled:opacity-50"
          >
            {creating ? "Creating…" : "Create order"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
