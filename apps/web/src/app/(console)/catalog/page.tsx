"use client";

import { useEffect, useState, useMemo } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatusBadge } from "@/components/StatusBadge";
import { Modal } from "@/components/Modal";
import { Package, Plus, Search, Star, Filter } from "lucide-react";

type Product = {
  id: string;
  name: string;
  sku: string;
  kind: string;
  basePriceCents: number;
  category: string | null;
  description: string | null;
  isFavorite: boolean;
};

const KINDS = ["ALL", "PRINT_ON_DEMAND", "INVENTORY_PULL", "CUSTOM_OUTSOURCING", "HYBRID"];

export default function CatalogPage() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: "", sku: "", kind: "PRINT_ON_DEMAND", basePriceCents: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!token) return;
    apiFetch<Product[]>("/products", { token })
      .then(setProducts)
      .catch((e: Error) => setError(e.message));
  }, [token]);

  const filtered = useMemo(() =>
    products.filter((p) => {
      const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
      const matchKind = kindFilter === "ALL" || p.kind === kindFilter;
      return matchSearch && matchKind;
    }),
    [products, search, kindFilter]
  );

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const created = await apiFetch<Product>("/products", {
        token,
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          sku: form.sku,
          kind: form.kind,
          basePriceCents: Math.round(parseFloat(form.basePriceCents || "0") * 100),
        }),
      });
      setProducts((prev) => [created, ...prev]);
      setCreateOpen(false);
      setForm({ name: "", sku: "", kind: "PRINT_ON_DEMAND", basePriceCents: "" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Products</p>
          <h1 className="mt-1 text-2xl font-bold text-white">Catalog</h1>
          <p className="mt-1 text-sm text-slate-400">Organization-scoped SKUs with POD, inventory pull, outsourcing, and hybrid modes.</p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-teal-200"
        >
          <Plus className="h-4 w-4" />
          Add product
        </button>
      </header>

      {error && <p className="text-sm text-danger">{error}</p>}

      {/* Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or SKU…"
            className="w-full rounded-xl border border-white/10 bg-ink-900 py-2.5 pl-9 pr-3 text-sm text-white outline-none ring-accent/40 placeholder:text-slate-600 focus:ring"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-500" />
          <div className="flex gap-1.5">
            {KINDS.map((k) => (
              <button
                key={k}
                onClick={() => setKindFilter(k)}
                className={`rounded-lg px-3 py-1.5 text-xs transition ${kindFilter === k ? "bg-accent/20 text-accent" : "text-slate-400 hover:text-white"}`}
              >
                {k === "ALL" ? "All" : k.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 && (
          <div className="col-span-3 flex flex-col items-center gap-3 py-16 text-center">
            <Package className="h-10 w-10 text-slate-600" />
            <p className="text-sm text-slate-500">
              {products.length === 0 ? "No products yet. Add your first SKU." : "No products match your filters."}
            </p>
          </div>
        )}
        {filtered.map((p) => (
          <div key={p.id} className="glass card-hover rounded-2xl p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-semibold text-white">{p.name}</p>
                <p className="mt-0.5 font-mono text-xs text-slate-500">{p.sku}</p>
              </div>
              <Star className={`mt-0.5 h-4 w-4 shrink-0 ${p.isFavorite ? "fill-warning text-warning" : "text-slate-600"}`} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <StatusBadge status={p.kind} />
              <span className="text-sm font-semibold text-white">
                ${(p.basePriceCents / 100).toFixed(2)}
              </span>
            </div>
            {p.description && (
              <p className="mt-3 text-xs leading-relaxed text-slate-500 line-clamp-2">{p.description}</p>
            )}
            <button className="mt-4 w-full rounded-lg border border-accent/30 py-2 text-xs font-medium text-accent transition hover:bg-accent/10">
              Quick order
            </button>
          </div>
        ))}
      </div>

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add product" size="md">
        <form onSubmit={onCreate} className="space-y-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-slate-500">SKU</label>
              <input
                required
                value={form.sku}
                onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Base Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.basePriceCents}
                onChange={(e) => setForm((f) => ({ ...f, basePriceCents: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Type</label>
            <select
              value={form.kind}
              onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none"
            >
              <option value="PRINT_ON_DEMAND">Print On Demand</option>
              <option value="INVENTORY_PULL">Inventory Pull</option>
              <option value="CUSTOM_OUTSOURCING">Custom Outsourcing</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="w-full rounded-xl bg-accent py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-teal-200 disabled:opacity-50"
          >
            {creating ? "Adding…" : "Add product"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
