"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { AIInsightCard } from "@/components/AIInsightCard";
import { Bot, Upload, Sparkles, AlertTriangle, CheckCircle, MessageSquare, Send, Zap, FileText } from "lucide-react";

type PreflightResult = {
  passed: boolean;
  score: number;
  issues: { severity: "error" | "warning" | "info"; code: string; message: string; autoFixAvailable?: boolean }[];
  autoFixAvailable: string[];
};

type InsightsResult = {
  predictions: { type: string; severity: "high" | "medium" | "low"; title: string; message: string; action?: string }[];
};

type CsrResult = {
  summary: string;
  draftReply: string;
  suggestedActions: string[];
};

type AITab = "preflight" | "insights" | "csr";

const SEV_COLORS: Record<string, string> = {
  error: "border-danger/30 bg-danger/5 text-danger",
  warning: "border-warning/30 bg-warning/5 text-warning",
  info: "border-info/30 bg-info/5 text-info",
};

export default function AIPage() {
  const { token } = useAuth();
  const [tab, setTab] = useState<AITab>("preflight");

  // Preflight
  const [filename, setFilename] = useState("");
  const [preflightResult, setPreflightResult] = useState<PreflightResult | null>(null);
  const [runningPreflight, setRunningPreflight] = useState(false);

  // Insights
  const [insights, setInsights] = useState<InsightsResult | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  // CSR
  const [csrInput, setCsrInput] = useState("");
  const [csrResult, setCsrResult] = useState<CsrResult | null>(null);
  const [runningCsr, setRunningCsr] = useState(false);

  async function runPreflight() {
    if (!filename.trim() || !token) return;
    setRunningPreflight(true);
    setPreflightResult(null);
    try {
      const result = await apiFetch<PreflightResult>("/ai/preflight", {
        token,
        method: "POST",
        body: JSON.stringify({ filename: filename.trim() }),
      });
      setPreflightResult(result);
    } finally {
      setRunningPreflight(false);
    }
  }

  async function loadInsights() {
    if (!token) return;
    setLoadingInsights(true);
    try {
      const result = await apiFetch<InsightsResult>("/ai/insights", { token });
      setInsights(result);
    } finally {
      setLoadingInsights(false);
    }
  }

  async function runCsr() {
    if (!csrInput.trim() || !token) return;
    setRunningCsr(true);
    setCsrResult(null);
    try {
      const result = await apiFetch<CsrResult>("/ai/csr", {
        token,
        method: "POST",
        body: JSON.stringify({ orderSummary: csrInput }),
      });
      setCsrResult(result);
    } finally {
      setRunningCsr(false);
    }
  }

  const TABS: { key: AITab; label: string; icon: typeof Bot }[] = [
    { key: "preflight", label: "Preflight", icon: Upload },
    { key: "insights", label: "Insights", icon: Sparkles },
    { key: "csr", label: "CSR Copilot", icon: MessageSquare },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Intelligence</p>
        <h1 className="mt-1 flex items-center gap-3 text-2xl font-bold text-white">
          <Bot className="h-6 w-6 text-violet" /> AI Operations Copilot
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Artwork preflight, operational predictions, and CSR assistance — all in one AI layer.
        </p>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-1">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 rounded-t-lg px-4 py-2.5 text-sm transition ${
              tab === key ? "border-b-2 border-accent font-semibold text-accent" : "text-slate-400 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {/* Preflight tab */}
      {tab === "preflight" && (
        <div className="space-y-5 animate-fade-in">
          <div className="glass rounded-2xl p-6">
            <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
              <FileText className="h-4 w-4 text-accent" /> AI Artwork Preflight
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Rule-based analysis simulating DPI checks, color space detection, bleed margins, and font embedding.
              Connect a vision API for production-grade results.
            </p>
            <div className="flex gap-3">
              <input
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="Enter filename (e.g. flyer_rgb_web.jpg)…"
                className="flex-1 rounded-xl border border-white/10 bg-ink-900 px-4 py-2.5 text-sm text-white outline-none ring-accent/40 placeholder:text-slate-600 focus:ring"
                onKeyDown={(e) => { if (e.key === "Enter") runPreflight(); }}
              />
              <button
                onClick={runPreflight}
                disabled={runningPreflight || !filename.trim()}
                className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-teal-200 disabled:opacity-50"
              >
                <Zap className="h-4 w-4" />
                {runningPreflight ? "Analyzing…" : "Analyze"}
              </button>
            </div>
          </div>

          {preflightResult && (
            <div className="space-y-4 animate-fade-in">
              <div className={`flex items-center gap-4 rounded-2xl border p-5 ${preflightResult.passed ? "border-success/30 bg-success/5" : "border-danger/30 bg-danger/5"}`}>
                {preflightResult.passed ? (
                  <CheckCircle className="h-8 w-8 shrink-0 text-success" />
                ) : (
                  <AlertTriangle className="h-8 w-8 shrink-0 text-danger" />
                )}
                <div>
                  <p className={`text-base font-bold ${preflightResult.passed ? "text-success" : "text-danger"}`}>
                    {preflightResult.passed ? "Preflight Passed" : "Preflight Issues Found"}
                  </p>
                  <p className="text-sm text-slate-400">
                    Quality score: <span className="font-semibold text-white">{preflightResult.score}/100</span>
                    {preflightResult.autoFixAvailable.length > 0 && (
                      <span className="ml-3 text-accent">Auto-fix available: {preflightResult.autoFixAvailable.join(", ")}</span>
                    )}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {preflightResult.issues.map((issue, i) => (
                  <div key={i} className={`flex items-start gap-3 rounded-xl border p-4 ${SEV_COLORS[issue.severity]}`}>
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wide">{issue.severity}</span>
                        <span className="font-mono text-xs opacity-60">{issue.code}</span>
                        {issue.autoFixAvailable && (
                          <span className="rounded-md bg-accent/20 px-1.5 py-0.5 text-[10px] font-semibold text-accent">Auto-fix</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm">{issue.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Insights tab */}
      {tab === "insights" && (
        <div className="space-y-5 animate-fade-in">
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Operational Predictions</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  AI analysis of delay risks, low stock, and approval bottlenecks based on live data.
                </p>
              </div>
              <button
                onClick={loadInsights}
                disabled={loadingInsights}
                className="flex items-center gap-2 rounded-xl bg-accent/10 px-4 py-2 text-sm font-medium text-accent transition hover:bg-accent/20 disabled:opacity-50"
              >
                <Sparkles className={`h-4 w-4 ${loadingInsights ? "animate-spin" : ""}`} />
                {loadingInsights ? "Analyzing…" : "Run analysis"}
              </button>
            </div>
          </div>

          {insights?.predictions.length === 0 && (
            <div className="glass rounded-2xl p-8 text-center">
              <CheckCircle className="mx-auto mb-3 h-10 w-10 text-success/50" />
              <p className="text-sm font-medium text-white">All systems nominal</p>
              <p className="mt-1 text-xs text-slate-500">No delay risks, low stock, or bottlenecks detected.</p>
            </div>
          )}

          <div className="space-y-3">
            {insights?.predictions.map((p, i) => (
              <AIInsightCard key={i} insight={p} />
            ))}
          </div>

          {!insights && !loadingInsights && (
            <div className="glass rounded-2xl p-8 text-center">
              <Bot className="mx-auto mb-3 h-10 w-10 text-slate-600" />
              <p className="text-sm text-slate-500">Click &quot;Run analysis&quot; to generate operational predictions.</p>
            </div>
          )}
        </div>
      )}

      {/* CSR Copilot tab */}
      {tab === "csr" && (
        <div className="space-y-5 animate-fade-in">
          <div className="glass rounded-2xl p-5">
            <h2 className="mb-1 text-sm font-semibold text-white">CSR Assistant</h2>
            <p className="mb-4 text-xs text-slate-500">
              Describe a customer order situation. The AI will summarize, draft a reply, and suggest actions.
              Connect to an LLM for production-quality responses.
            </p>
            <div className="space-y-3">
              <textarea
                value={csrInput}
                onChange={(e) => setCsrInput(e.target.value)}
                rows={4}
                placeholder="e.g. Customer placed order PO-2024-042 for 500 branded folders. Status is PRODUCTION for 3 days. Customer emailed asking for update."
                className="w-full resize-none rounded-xl border border-white/10 bg-ink-900 px-4 py-3 text-sm text-white outline-none ring-accent/40 placeholder:text-slate-600 focus:ring"
              />
              <button
                onClick={runCsr}
                disabled={runningCsr || !csrInput.trim()}
                className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-teal-200 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {runningCsr ? "Generating…" : "Generate response"}
              </button>
            </div>
          </div>

          {csrResult && (
            <div className="space-y-4 animate-fade-in">
              <div className="glass rounded-2xl p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Summary</p>
                <p className="text-sm text-slate-200">{csrResult.summary}</p>
              </div>
              <div className="glass rounded-2xl p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Draft reply</p>
                <div className="rounded-xl border border-accent/20 bg-accent/5 p-4">
                  <p className="text-sm leading-relaxed text-slate-200">{csrResult.draftReply}</p>
                </div>
                <button className="mt-3 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 transition hover:border-white/25">
                  Copy to clipboard
                </button>
              </div>
              <div className="glass rounded-2xl p-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Suggested actions</p>
                <div className="space-y-2">
                  {csrResult.suggestedActions.map((action, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-lg bg-white/[0.04] px-3 py-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-accent">
                        {i + 1}
                      </span>
                      <p className="text-sm text-slate-300">{action}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
