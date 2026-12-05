"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Modal } from "@/components/Modal";
import { Users, Plus, Star, Globe, Zap, MessageSquare } from "lucide-react";

type Vendor = {
  id: string;
  name: string;
  status: string;
  capabilities: string[];
  regions: string[];
  leadTimeDays: number;
  defectRatePct: number;
  slaScore: number;
  priceIndex: number;
  contactEmail: string | null;
  certifications: string[];
  _count: { quotes: number };
};

type AIRec = {
  vendor: Vendor;
  rank: number;
  reason: string;
};

export default function VendorsPage() {
  const { token } = useAuth();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [aiRecs, setAiRecs] = useState<AIRec[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: "", contactEmail: "", leadTimeDays: "5", capabilities: "", regions: "" });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    if (!token) return;
    apiFetch<Vendor[]>("/vendors", { token }).then(setVendors).catch(() => {});
    apiFetch<AIRec[]>("/vendors/ai-recommend", { token }).then(setAiRecs).catch(() => {});
  };

  useEffect(() => { load(); }, [token]); // eslint-disable-line

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const created = await apiFetch<Vendor>("/vendors", {
        token,
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          contactEmail: form.contactEmail || undefined,
          leadTimeDays: parseInt(form.leadTimeDays),
          capabilities: form.capabilities.split(",").map((s) => s.trim()).filter(Boolean),
          regions: form.regions.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      setVendors((prev) => [created, ...prev]);
      setCreateOpen(false);
      setForm({ name: "", contactEmail: "", leadTimeDays: "5", capabilities: "", regions: "" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setCreating(false);
    }
  }

  const avgSla = vendors.length > 0 ? Math.round(vendors.reduce((s, v) => s + v.slaScore, 0) / vendors.length) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Supply Chain</p>
          <h1 className="mt-1 text-2xl font-bold text-white">Vendor Network</h1>
          <p className="mt-1 text-sm text-slate-400">
            Vendor directory with SLA scoring, AI-recommended routing, and RFQ management.
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-teal-200"
        >
          <Plus className="h-4 w-4" /> Add vendor
        </button>
      </header>

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Active Vendors" value={vendors.filter((v) => v.status === "ACTIVE").length} hint="In network" accentColor="success" icon={<Users className="h-4 w-4" />} />
        <StatCard title="Avg SLA Score" value={avgSla > 0 ? `${avgSla}%` : "—"} hint="Network average" accentColor="accent" />
        <StatCard title="Total Quotes" value={vendors.reduce((s, v) => s + v._count.quotes, 0)} hint="All time" accentColor="info" />
      </div>

      {/* AI Recommendations */}
      {aiRecs.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
            <Zap className="h-4 w-4 text-accent" /> AI Routing Recommendations
          </h2>
          <div className="grid gap-3 md:grid-cols-3">
            {aiRecs.map((rec) => (
              <div key={rec.vendor.id} className="rounded-2xl border border-accent/20 bg-accent/5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-white">{rec.vendor.name}</p>
                  <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs font-bold text-accent">#{rec.rank}</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{rec.reason}</p>
                <div className="mt-3 flex gap-3 text-xs text-slate-500">
                  <span>SLA: {rec.vendor.slaScore.toFixed(0)}%</span>
                  <span>{rec.vendor.leadTimeDays}d lead</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Vendor cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {vendors.length === 0 && (
          <div className="col-span-3 flex flex-col items-center gap-3 py-16 text-center">
            <Users className="h-10 w-10 text-slate-600" />
            <p className="text-sm text-slate-500">No vendors yet. Add your first production partner.</p>
          </div>
        )}
        {vendors.map((v) => (
          <div key={v.id} className="glass card-hover rounded-2xl p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-white">{v.name}</p>
                {v.contactEmail && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <MessageSquare className="h-3 w-3" /> {v.contactEmail}
                  </p>
                )}
              </div>
              <StatusBadge status={v.status} />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-white/[0.04] px-2 py-2">
                <p className="text-lg font-bold text-accent">{v.slaScore.toFixed(0)}%</p>
                <p className="text-[10px] text-slate-500">SLA</p>
              </div>
              <div className="rounded-lg bg-white/[0.04] px-2 py-2">
                <p className="text-lg font-bold text-white">{v.leadTimeDays}d</p>
                <p className="text-[10px] text-slate-500">Lead</p>
              </div>
              <div className="rounded-lg bg-white/[0.04] px-2 py-2">
                <p className="text-lg font-bold text-info">{v.defectRatePct.toFixed(1)}%</p>
                <p className="text-[10px] text-slate-500">Defect</p>
              </div>
            </div>

            {v.capabilities.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {v.capabilities.map((cap) => (
                  <span key={cap} className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] text-slate-400">{cap}</span>
                ))}
              </div>
            )}

            {v.regions.length > 0 && (
              <p className="mt-2 flex items-center gap-1 text-[10px] text-slate-500">
                <Globe className="h-3 w-3" /> {v.regions.join(", ")}
              </p>
            )}

            <div className="mt-4 flex gap-2">
              <button className="flex-1 rounded-lg border border-white/10 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:text-white">
                Request Quote
              </button>
              <button className="flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-slate-400 transition hover:text-warning">
                <Star className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create vendor modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add vendor" size="md">
        <form onSubmit={onCreate} className="space-y-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Vendor name</label>
            <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Contact email</label>
              <input type="email" value={form.contactEmail} onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring" />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Lead time (days)</label>
              <input type="number" min="1" value={form.leadTimeDays} onChange={(e) => setForm((f) => ({ ...f, leadTimeDays: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Capabilities (comma-separated)</label>
            <input value={form.capabilities} onChange={(e) => setForm((f) => ({ ...f, capabilities: e.target.value }))}
              placeholder="Offset, Digital, Wide Format…"
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring" />
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-slate-500">Regions (comma-separated)</label>
            <input value={form.regions} onChange={(e) => setForm((f) => ({ ...f, regions: e.target.value }))}
              placeholder="US-West, EU, APAC…"
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring" />
          </div>
          <button type="submit" disabled={creating}
            className="w-full rounded-xl bg-accent py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-teal-200 disabled:opacity-50">
            {creating ? "Adding…" : "Add vendor"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
