import Link from "next/link";

export default function HomePage() {
  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-500/20 via-transparent to-transparent" />
      <div className="mx-auto flex max-w-5xl flex-col gap-16 px-6 pb-24 pt-20 md:pt-28">
        <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">PrintOS</p>
            <h1 className="text-balance text-4xl font-semibold tracking-tight text-white md:text-5xl">
              Operational orchestration for distributed brand production.
            </h1>
            <p className="max-w-2xl text-pretty text-base text-slate-400 md:text-lg">
              Orders, inventory, production queues, vendor routing, and fulfillment signals in one layer —
              built to validate AI-assisted coordination, not another static storefront.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-ink-950 shadow-lg shadow-teal-500/20 transition hover:bg-teal-200"
            >
              Create workspace
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-100 transition hover:border-white/30 hover:bg-white/5"
            >
              Sign in
            </Link>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Production OS",
              body: "Pipeline states, SLA risk signals, and a live activity feed across facilities.",
            },
            {
              title: "Inventory engine",
              body: "Reservations, warehouses, and fulfillment-aware routing hooks (expandable).",
            },
            {
              title: "AI preflight (next)",
              body: "Artwork validation and auto-fix suggestions as a hard gate before production.",
            },
          ].map((card) => (
            <div key={card.title} className="glass rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-white">{card.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{card.body}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
