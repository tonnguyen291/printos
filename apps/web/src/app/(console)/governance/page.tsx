"use client";

import { useState } from "react";
import { Shield, Lock, Palette, Type, AlertCircle, Plus } from "lucide-react";

type BrandRule = {
  id: string;
  category: string;
  name: string;
  value: string;
  enforced: boolean;
};

const DEMO_RULES: BrandRule[] = [
  { id: "1", category: "Colors", name: "Primary Brand Color", value: "#003087", enforced: true },
  { id: "2", category: "Colors", name: "Secondary Accent", value: "#FFB81C", enforced: true },
  { id: "3", category: "Colors", name: "Background", value: "#FFFFFF", enforced: true },
  { id: "4", category: "Typography", name: "Primary Font", value: "Inter, sans-serif", enforced: true },
  { id: "5", category: "Typography", name: "Heading Weight", value: "700 (Bold)", enforced: true },
  { id: "6", category: "Typography", name: "Body Size", value: "16px minimum", enforced: false },
  { id: "7", category: "Logos", name: "Minimum Logo Size", value: "120px wide", enforced: true },
  { id: "8", category: "Logos", name: "Clear Space", value: "1× logo height on all sides", enforced: true },
  { id: "9", category: "Legal", name: "Copyright Notice", value: "© 2024 Company Name. All rights reserved.", enforced: true },
  { id: "10", category: "Legal", name: "Disclaimer", value: "Results may vary. See terms and conditions.", enforced: false },
];

const SPENDING_LIMITS = [
  { role: "Customer User", monthly: "$2,500", single: "$500", requiresApproval: "> $250" },
  { role: "Customer Manager", monthly: "$25,000", single: "$5,000", requiresApproval: "> $2,500" },
  { role: "CSR", monthly: "Unlimited", single: "$10,000", requiresApproval: "> $5,000" },
  { role: "Org Admin", monthly: "Unlimited", single: "Unlimited", requiresApproval: "None" },
];

const APPROVAL_CHAINS = [
  {
    name: "Standard Order Approval",
    steps: ["Customer User", "Customer Manager", "Finance"],
    active: true,
  },
  {
    name: "Large Print Run (> $10k)",
    steps: ["Customer Manager", "Regional Director", "Corporate"],
    active: true,
  },
  {
    name: "Emergency Reorder",
    steps: ["CSR", "Org Admin"],
    active: false,
  },
];

const CATEGORY_ICONS: Record<string, typeof Shield> = {
  Colors: Palette,
  Typography: Type,
  Logos: Lock,
  Legal: AlertCircle,
};

function ColorSwatch({ hex }: { hex: string }) {
  const isHex = /^#[0-9A-Fa-f]{6}$/.test(hex);
  if (!isHex) return null;
  return (
    <span
      className="inline-block h-4 w-4 rounded-full border border-white/20"
      style={{ backgroundColor: hex }}
    />
  );
}

export default function GovernancePage() {
  const [tab, setTab] = useState<"brand" | "spending" | "workflows">("brand");

  const grouped = DEMO_RULES.reduce<Record<string, BrandRule[]>>((acc, r) => {
    acc[r.category] = [...(acc[r.category] ?? []), r];
    return acc;
  }, {});

  return (
    <div className="space-y-6 animate-fade-in">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Control</p>
        <h1 className="mt-1 flex items-center gap-3 text-2xl font-bold text-white">
          <Shield className="h-6 w-6 text-warning" /> Brand Governance
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Brand rules, spending limits, and multi-step approval workflows for enterprise compliance.
        </p>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-1">
        {(["brand", "spending", "workflows"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-t-lg px-4 py-2.5 text-sm transition ${
              tab === t ? "border-b-2 border-accent font-semibold text-accent" : "text-slate-400 hover:text-white"
            }`}
          >
            {t === "brand" ? "Brand Rules" : t === "spending" ? "Spending Limits" : "Approval Workflows"}
          </button>
        ))}
      </div>

      {/* Brand Rules */}
      {tab === "brand" && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">{DEMO_RULES.length} rules · {DEMO_RULES.filter((r) => r.enforced).length} enforced</p>
            <button className="flex items-center gap-2 rounded-xl bg-accent/10 px-3 py-2 text-xs font-medium text-accent transition hover:bg-accent/20">
              <Plus className="h-3.5 w-3.5" /> Add rule
            </button>
          </div>
          {Object.entries(grouped).map(([category, rules]) => {
            const Icon = CATEGORY_ICONS[category] ?? Shield;
            return (
              <section key={category} className="glass rounded-2xl p-5">
                <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
                  <Icon className="h-4 w-4 text-accent" /> {category}
                </h2>
                <div className="space-y-2">
                  {rules.map((rule) => (
                    <div key={rule.id} className="flex items-center gap-4 rounded-xl bg-white/[0.04] px-4 py-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">{rule.name}</p>
                        <div className="mt-0.5 flex items-center gap-2">
                          <ColorSwatch hex={rule.value} />
                          <p className="font-mono text-xs text-slate-400">{rule.value}</p>
                        </div>
                      </div>
                      <span className={`rounded-lg px-2.5 py-1 text-xs font-medium ${rule.enforced ? "bg-success/10 text-success" : "bg-slate-500/10 text-slate-400"}`}>
                        {rule.enforced ? <><Lock className="mr-1 inline h-3 w-3" />Enforced</> : "Advisory"}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Spending Limits */}
      {tab === "spending" && (
        <div className="space-y-4 animate-fade-in">
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <table className="min-w-full divide-y divide-white/10 text-sm">
              <thead className="bg-white/5 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Monthly Limit</th>
                  <th className="px-5 py-3">Single Order</th>
                  <th className="px-5 py-3">Requires Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {SPENDING_LIMITS.map((row) => (
                  <tr key={row.role} className="hover:bg-white/[0.03]">
                    <td className="px-5 py-4 font-medium text-white">{row.role}</td>
                    <td className="px-5 py-4 text-slate-300">{row.monthly}</td>
                    <td className="px-5 py-4 text-slate-300">{row.single}</td>
                    <td className="px-5 py-4">
                      {row.requiresApproval === "None" ? (
                        <span className="text-slate-500">None</span>
                      ) : (
                        <span className="text-warning">{row.requiresApproval}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Approval Workflows */}
      {tab === "workflows" && (
        <div className="space-y-4 animate-fade-in">
          {APPROVAL_CHAINS.map((chain) => (
            <div key={chain.name} className="glass card-hover rounded-2xl p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">{chain.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{chain.steps.length} approval steps</p>
                </div>
                <span className={`rounded-lg px-3 py-1.5 text-xs font-medium ${chain.active ? "bg-success/10 text-success" : "bg-slate-500/10 text-slate-400"}`}>
                  {chain.active ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="mt-4 flex items-center gap-2 overflow-x-auto">
                {chain.steps.map((step, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs">
                      <p className="font-semibold text-white">{step}</p>
                      <p className="text-[10px] text-slate-500">Step {i + 1}</p>
                    </div>
                    {i < chain.steps.length - 1 && (
                      <div className="h-px w-6 bg-white/20" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
