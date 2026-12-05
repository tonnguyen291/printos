"use client";

import { Sparkles, AlertTriangle, TrendingUp, RotateCcw, ArrowRight } from "lucide-react";

type Severity = "high" | "medium" | "low";

export type AIInsight = {
  type: string;
  severity: Severity;
  title: string;
  message: string;
  action?: string;
};

const sevConfig: Record<Severity, { border: string; bg: string; text: string; icon: typeof AlertTriangle }> = {
  high: { border: "border-danger/30", bg: "bg-danger/10", text: "text-danger", icon: AlertTriangle },
  medium: { border: "border-warning/30", bg: "bg-warning/10", text: "text-warning", icon: TrendingUp },
  low: { border: "border-info/30", bg: "bg-info/10", text: "text-info", icon: RotateCcw },
};

export function AIInsightCard({ insight }: { insight: AIInsight }) {
  const cfg = sevConfig[insight.severity];
  const Icon = cfg.icon;
  return (
    <div className={`rounded-xl border ${cfg.border} ${cfg.bg} p-4 animate-fade-in`}>
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.text}`} />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3 w-3 text-accent opacity-70" />
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              AI · {insight.type.replace(/_/g, " ")}
            </span>
          </div>
          <p className={`mt-1 text-sm font-semibold ${cfg.text}`}>{insight.title}</p>
          <p className="mt-1 text-sm text-slate-400">{insight.message}</p>
          {insight.action && (
            <button className="mt-3 flex items-center gap-1 text-xs font-medium text-accent transition hover:text-teal-300">
              {insight.action} <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
