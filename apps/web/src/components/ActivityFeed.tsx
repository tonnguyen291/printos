"use client";

import { Activity, Package, Truck, CheckCircle, AlertCircle } from "lucide-react";

export type FeedItem = {
  id: string;
  type: string;
  message: string;
  at: string;
  userId?: string | null;
};

const TYPE_ICON: Record<string, { icon: typeof Activity; color: string }> = {
  ORDER_CREATED: { icon: Package, color: "text-accent" },
  ORDER_STATUS: { icon: Activity, color: "text-info" },
  SHIPMENT: { icon: Truck, color: "text-violet" },
  APPROVAL: { icon: CheckCircle, color: "text-success" },
  ALERT: { icon: AlertCircle, color: "text-warning" },
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function ActivityFeed({ items, className = "" }: { items: FeedItem[]; className?: string }) {
  return (
    <div className={`space-y-0 ${className}`}>
      {items.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-500">No activity yet.</p>
      )}
      {items.map((item, i) => {
        const config = TYPE_ICON[item.type] ?? { icon: Activity, color: "text-slate-400" };
        const Icon = config.icon;
        return (
          <div key={item.id} className={`flex gap-3 py-3 ${i < items.length - 1 ? "border-b border-white/[0.05]" : ""}`}>
            <div className={`mt-0.5 shrink-0 ${config.color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-slate-200">{item.message}</p>
            </div>
            <time className="shrink-0 text-xs text-slate-600">{timeAgo(item.at)}</time>
          </div>
        );
      })}
    </div>
  );
}
