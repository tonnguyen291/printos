import Link from "next/link";
import {
  Zap,
  Cpu,
  Boxes,
  Bot,
  Shield,
  BarChart3,
  Users,
  Truck,
  CheckCircle,
  ArrowRight,
  Package,
} from "lucide-react";

const FEATURES = [
  {
    icon: Cpu,
    title: "Production OS",
    body: "Kanban pipeline across 9 stages — from intake to delivery. Real-time SLA risk scoring and operator assignment.",
    color: "text-accent",
    bg: "bg-accent/10",
  },
  {
    icon: Boxes,
    title: "Inventory Engine",
    body: "Multi-warehouse stock tracking with reservation logic, low-stock alerts, and AI-driven reorder forecasting.",
    color: "text-info",
    bg: "bg-info/10",
  },
  {
    icon: Bot,
    title: "AI Copilot",
    body: "Preflight artwork validation, delay prediction, CSR draft replies, and reorder suggestions — all autonomous.",
    color: "text-violet",
    bg: "bg-violet/10",
  },
  {
    icon: Shield,
    title: "Brand Governance",
    body: "Locked templates, approved color palettes, multi-step approval chains, and spending limit enforcement.",
    color: "text-warning",
    bg: "bg-warning/10",
  },
  {
    icon: Users,
    title: "Vendor Network",
    body: "Vendor directory with SLA scoring, AI-recommended routing, RFQ engine, and quote comparison workflows.",
    color: "text-success",
    bg: "bg-success/10",
  },
  {
    icon: Truck,
    title: "Fulfillment",
    body: "Multi-carrier shipment tracking, live status timeline, multi-warehouse routing for lowest cost and best SLA.",
    color: "text-pink-400",
    bg: "bg-pink-400/10",
  },
  {
    icon: CheckCircle,
    title: "Approvals",
    body: "Multi-step approval workflows for orders, proofs, and brand assets — with one-click approve/reject and audit trail.",
    color: "text-teal-300",
    bg: "bg-teal-300/10",
  },
  {
    icon: BarChart3,
    title: "Analytics Engine",
    body: "Operational SLA compliance, financial margin tracking, vendor performance, and customer reorder intelligence.",
    color: "text-orange-400",
    bg: "bg-orange-400/10",
  },
  {
    icon: Package,
    title: "Catalog + Ordering",
    body: "Organization-scoped product catalog with POD, inventory pull, outsourcing, and hybrid fulfillment modes.",
    color: "text-cyan-400",
    bg: "bg-cyan-400/10",
  },
];

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Background glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="absolute top-1/3 right-0 h-64 w-64 rounded-full bg-violet-500/8 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-blue-500/8 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-6 pb-32 pt-20 md:pt-32">
        {/* Hero */}
        <header className="flex flex-col items-center text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-medium text-accent">
            <Zap className="h-3 w-3" />
            AI-Native Brand Supply Chain Infrastructure
          </div>
          <h1 className="max-w-4xl text-balance text-5xl font-bold tracking-tight text-white md:text-7xl">
            The{" "}
            <span className="gradient-text">operating system</span>{" "}
            for enterprise brand production
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg text-slate-400">
            Orders, inventory, production queues, vendor routing, and fulfillment signals in one unified platform — built to validate AI-assisted coordination, not another static storefront.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="group flex items-center gap-2 rounded-xl bg-accent px-7 py-3.5 text-sm font-semibold text-ink-950 shadow-lg shadow-teal-500/25 transition hover:bg-teal-200 hover:shadow-teal-500/40"
            >
              Create workspace
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-white/15 px-7 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/5"
            >
              Sign in
            </Link>
          </div>
        </header>

        {/* Module grid */}
        <section className="mt-24">
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
            10 modules · 1 platform
          </p>
          <h2 className="mb-10 text-center text-2xl font-bold text-white">
            Every layer of brand production, connected
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="glass card-hover rounded-2xl p-5"
                >
                  <div className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl ${f.bg}`}>
                    <Icon className={`h-4.5 w-4.5 ${f.color}`} />
                  </div>
                  <h3 className="text-sm font-semibold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA strip */}
        <section className="mt-20 rounded-2xl border border-accent/20 bg-gradient-to-r from-accent/10 via-teal-500/5 to-transparent p-8 text-center">
          <h2 className="text-2xl font-bold text-white">
            Your moat is <span className="gradient-text">operational orchestration intelligence</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-400">
            Not a print storefront. An AI-native infrastructure layer enterprises depend on for routing, compliance, and supply chain automation.
          </p>
          <Link
            href="/register"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-ink-950 transition hover:bg-teal-200"
          >
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </main>
  );
}
