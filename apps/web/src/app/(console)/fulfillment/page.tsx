"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatusBadge } from "@/components/StatusBadge";
import { StatCard } from "@/components/StatCard";
import { Truck, Package, MapPin, Star } from "lucide-react";

type Shipment = {
  id: string;
  carrier: string;
  trackingNumber: string | null;
  status: string;
  shippedAt: string | null;
  estimatedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  order: { poNumber: string | null } | null;
  trackingEvents: { status: string; location: string | null; occurredAt: string }[];
};

const SHIPMENT_STAGES = [
  "PRINTING",
  "PACKAGING",
  "CARRIER_PICKUP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

function ShipmentTimeline({ shipment }: { shipment: Shipment }) {
  const currentIdx = SHIPMENT_STAGES.indexOf(shipment.status);
  return (
    <div className="mt-4 flex items-center gap-0">
      {SHIPMENT_STAGES.map((stage, idx) => {
        const done = idx < currentIdx;
        const active = idx === currentIdx;
        return (
          <div key={stage} className="flex flex-1 items-center">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold transition ${
                  active ? "bg-accent text-ink-950 ring-2 ring-accent/40" : done ? "bg-accent/30 text-accent" : "bg-white/10 text-slate-600"
                }`}
              >
                {done ? "✓" : idx + 1}
              </div>
              <p className={`mt-1 max-w-[60px] text-center text-[9px] leading-tight ${active ? "text-accent" : done ? "text-slate-400" : "text-slate-700"}`}>
                {stage.replace(/_/g, " ")}
              </p>
            </div>
            {idx < SHIPMENT_STAGES.length - 1 && (
              <div className={`h-0.5 flex-1 ${done || active ? "bg-accent/40" : "bg-white/10"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function FulfillmentPage() {
  const { token } = useAuth();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    apiFetch<Shipment[]>("/shipments", { token })
      .then(setShipments)
      .catch((e: Error) => setError(e.message));
  }, [token]);

  const inTransit = shipments.filter((s) => !["DELIVERED"].includes(s.status)).length;
  const delivered = shipments.filter((s) => s.status === "DELIVERED").length;

  return (
    <div className="space-y-6 animate-fade-in">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Logistics</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Fulfillment</h1>
        <p className="mt-1 text-sm text-slate-400">
          Multi-carrier shipment tracking with live status timelines and warehouse routing.
        </p>
      </header>

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Total Shipments" value={shipments.length} hint="All time" accentColor="info" icon={<Truck className="h-4 w-4" />} />
        <StatCard title="In Transit" value={inTransit} hint="Active shipments" accentColor="warning" />
        <StatCard title="Delivered" value={delivered} hint="Completed" accentColor="success" icon={<Star className="h-4 w-4" />} />
      </div>

      <div className="space-y-4">
        {shipments.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Truck className="h-10 w-10 text-slate-600" />
            <p className="text-sm text-slate-500">No shipments yet. Shipments are created when orders enter the SHIPMENT stage.</p>
          </div>
        )}
        {shipments.map((s) => (
          <div key={s.id} className="glass card-hover rounded-2xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-semibold text-white">
                    {s.order?.poNumber ?? s.id.slice(0, 10)}
                  </p>
                  <StatusBadge status={s.status} />
                </div>
                <div className="mt-1.5 flex items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Package className="h-3 w-3" /> {s.carrier}
                  </span>
                  {s.trackingNumber && (
                    <span className="flex items-center gap-1 font-mono">
                      {s.trackingNumber}
                    </span>
                  )}
                  {s.trackingEvents[0]?.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {s.trackingEvents[0].location}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right text-xs text-slate-500">
                {s.estimatedAt && (
                  <p>ETA: {new Date(s.estimatedAt).toLocaleDateString()}</p>
                )}
                {s.deliveredAt && (
                  <p className="text-success">Delivered {new Date(s.deliveredAt).toLocaleDateString()}</p>
                )}
              </div>
            </div>
            <ShipmentTimeline shipment={s} />
          </div>
        ))}
      </div>
    </div>
  );
}
