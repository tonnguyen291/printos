"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";

type StatCardProps = {
  title: string;
  value: string | number;
  hint?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  accentColor?: "accent" | "success" | "warning" | "danger" | "info" | "violet";
  icon?: React.ReactNode;
};

const colorMap: Record<string, string> = {
  accent: "text-accent",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
  violet: "text-violet",
};

const trendIcon = {
  up: TrendingUp,
  down: TrendingDown,
  neutral: Minus,
};
const trendColor = {
  up: "text-success",
  down: "text-danger",
  neutral: "text-slate-400",
};

export function StatCard({ title, value, hint, trend, trendValue, accentColor = "accent", icon }: StatCardProps) {
  const TrendIcon = trend ? trendIcon[trend] : null;

  return (
    <div className="glass card-hover rounded-2xl p-5 animate-fade-in">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
        {icon && <span className="text-slate-500">{icon}</span>}
      </div>
      <p className={`mt-3 text-3xl font-bold ${colorMap[accentColor]}`}>{value}</p>
      <div className="mt-2 flex items-center gap-2">
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
        {TrendIcon && trendValue && (
          <span className={`ml-auto flex items-center gap-1 text-xs font-medium ${trendColor[trend!]}`}>
            <TrendIcon className="h-3 w-3" />
            {trendValue}
          </span>
        )}
      </div>
    </div>
  );
}
