"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatCard } from "@/components/StatCard";
import { Boxes, AlertTriangle, Package, Building2 } from "lucide-react";

type InventoryItem = {
  id: string;
  sku: string;
  productName: string;
  quantity: number;
  reserved: number;
  available: number;
  reorderAt: number;
  isLow: boolean;
  warehouse: { id: string; name: string; region: string | null };
};

type Warehouse = {
  id: string;
  name: string;
  region: string | null;
  _count: { inventory: number };
};

export default function InventoryPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("ALL");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    Promise.all([
      apiFetch<InventoryItem[]>("/inventory", { token }),
      apiFetch<Warehouse[]>("/inventory/warehouses", { token }),
    ])
      .then(([inv, wh]) => { setItems(inv); setWarehouses(wh); })
      .catch((e: Error) => setError(e.message));
  }, [token]);

  const filtered = selectedWarehouse === "ALL"
    ? items
    : items.filter((i) => i.warehouse.id === selectedWarehouse);

  const lowCount = filtered.filter((i) => i.isLow).length;
  const totalAvailable = filtered.reduce((s, i) => s + i.available, 0);
  const totalReserved = filtered.reduce((s, i) => s + i.reserved, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Supply Chain</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Inventory Engine</h1>
        <p className="mt-1 text-sm text-slate-400">
          Multi-warehouse stock tracking with reservations, availability, and reorder thresholds.
        </p>
      </header>

      {error && <p className="text-sm text-danger">{error}</p>}

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Total SKUs" value={filtered.length} hint="In selected warehouse" accentColor="info" icon={<Package className="h-4 w-4" />} />
        <StatCard title="Available Units" value={totalAvailable} hint="Unreserved stock" accentColor="success" />
        <StatCard title="Low Stock Alerts" value={lowCount} hint="Below reorder threshold" accentColor={lowCount > 0 ? "danger" : "success"} icon={<AlertTriangle className="h-4 w-4" />} />
      </div>

      {/* Warehouse tabs */}
      <div className="flex items-center gap-2 overflow-x-auto">
        <Building2 className="h-4 w-4 shrink-0 text-slate-500" />
        <button
          onClick={() => setSelectedWarehouse("ALL")}
          className={`shrink-0 rounded-lg px-3 py-1.5 text-xs transition ${selectedWarehouse === "ALL" ? "bg-accent/20 text-accent" : "text-slate-400 hover:text-white"}`}
        >
          All warehouses
        </button>
        {warehouses.map((w) => (
          <button
            key={w.id}
            onClick={() => setSelectedWarehouse(w.id)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs transition ${selectedWarehouse === w.id ? "bg-accent/20 text-accent" : "text-slate-400 hover:text-white"}`}
          >
            {w.name} {w.region && `(${w.region})`}
          </button>
        ))}
      </div>

      {/* Inventory table */}
      <div className="overflow-hidden rounded-2xl border border-white/10">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead className="bg-white/5 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3">SKU / Product</th>
              <th className="px-5 py-3">Warehouse</th>
              <th className="px-5 py-3 text-right">Total</th>
              <th className="px-5 py-3 text-right">Reserved</th>
              <th className="px-5 py-3 text-right">Available</th>
              <th className="px-5 py-3 text-right">Reorder At</th>
              <th className="px-5 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-500">
                  <Boxes className="mx-auto mb-3 h-8 w-8 text-slate-700" />
                  No inventory records yet. Push stock after setting up warehouses.
                </td>
              </tr>
            )}
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-white/[0.03]">
                <td className="px-5 py-3.5">
                  <p className="font-medium text-white">{item.productName || item.sku}</p>
                  <p className="font-mono text-xs text-slate-500">{item.sku}</p>
                </td>
                <td className="px-5 py-3.5 text-slate-300">
                  {item.warehouse.name}
                  {item.warehouse.region && <span className="ml-1 text-slate-500">· {item.warehouse.region}</span>}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-slate-200">{item.quantity}</td>
                <td className="px-5 py-3.5 text-right font-mono text-slate-400">{item.reserved}</td>
                <td className="px-5 py-3.5 text-right font-mono font-semibold text-white">{item.available}</td>
                <td className="px-5 py-3.5 text-right font-mono text-slate-500">{item.reorderAt}</td>
                <td className="px-5 py-3.5 text-center">
                  {item.isLow ? (
                    <span className="badge bg-danger/10 text-danger">
                      <AlertTriangle className="h-3 w-3" /> Low stock
                    </span>
                  ) : (
                    <span className="badge badge-delivered">In stock</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary footer */}
      {filtered.length > 0 && (
        <div className="flex gap-6 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-xs text-slate-400">
          <span>{filtered.length} SKUs</span>
          <span>{totalAvailable} available</span>
          <span>{totalReserved} reserved</span>
          {lowCount > 0 && <span className="text-danger">{lowCount} need reorder</span>}
        </div>
      )}
    </div>
  );
}
