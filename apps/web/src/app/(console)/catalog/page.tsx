"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

type Product = {
  id: string;
  name: string;
  sku: string;
  kind: string;
  basePriceCents: number;
};

export default function CatalogPage() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    apiFetch<Product[]>("/products", { token })
      .then(setProducts)
      .catch((e: Error) => setError(e.message));
  }, [token]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Catalog</h1>
          <p className="text-sm text-slate-400">
            Organization-scoped SKUs with POD, inventory pull, outsourcing, and hybrid modes.
          </p>
        </div>
      </header>
      {error && <p className="text-sm text-rose-400">{error}</p>}
      <div className="overflow-hidden rounded-2xl border border-white/10">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead className="bg-white/5 text-left text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Kind</th>
              <th className="px-4 py-3 text-right">Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-slate-200">
            {products.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={4}>
                  No products yet. Seed via API or Prisma Studio.
                </td>
              </tr>
            )}
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-white/5">
                <td className="px-4 py-3 font-medium text-white">{p.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-400">{p.sku}</td>
                <td className="px-4 py-3 text-xs uppercase tracking-wide text-accent">{p.kind}</td>
                <td className="px-4 py-3 text-right">
                  ${(p.basePriceCents / 100).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
