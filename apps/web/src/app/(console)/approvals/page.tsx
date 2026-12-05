"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatusBadge } from "@/components/StatusBadge";
import { StatCard } from "@/components/StatCard";
import { Modal } from "@/components/Modal";
import { CheckCircle, XCircle, Clock, ChevronRight, MessageSquare } from "lucide-react";

type ApprovalStep = {
  id: string;
  stepIndex: number;
  role: string;
  status: string;
  action: string | null;
  comment: string | null;
  approver: { name: string | null; email: string } | null;
};

type Workflow = {
  id: string;
  title: string;
  status: string;
  currentStep: number;
  createdAt: string;
  order: { poNumber: string | null } | null;
  steps: ApprovalStep[];
};

export default function ApprovalsPage() {
  const { token } = useAuth();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [tab, setTab] = useState<"pending" | "all">("pending");
  const [actWorkflow, setActWorkflow] = useState<Workflow | null>(null);
  const [actType, setActType] = useState<"approve" | "reject">("approve");
  const [comment, setComment] = useState("");
  const [acting, setActing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    if (!token) return;
    const path = tab === "pending" ? "/approvals/pending" : "/approvals";
    apiFetch<Workflow[]>(path, { token })
      .then(setWorkflows)
      .catch((e: Error) => setError(e.message));
  };

  useEffect(() => { load(); }, [token, tab]); // eslint-disable-line

  const pending = workflows.filter((w) => w.status === "PENDING").length;

  async function onAct() {
    if (!actWorkflow || !token) return;
    setActing(true);
    try {
      await apiFetch(`/approvals/${actWorkflow.id}/${actType}`, {
        token,
        method: "POST",
        body: JSON.stringify({ comment }),
      });
      setActWorkflow(null);
      setComment("");
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setActing(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Control</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Approval Workflows</h1>
        <p className="mt-1 text-sm text-slate-400">
          Multi-step approval chains for orders, proofs, and brand assets with full audit trail.
        </p>
      </header>

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Pending" value={pending} hint="Awaiting action" accentColor="warning" icon={<Clock className="h-4 w-4" />} />
        <StatCard title="Approved" value={workflows.filter((w) => w.status === "APPROVED").length} hint="This period" accentColor="success" icon={<CheckCircle className="h-4 w-4" />} />
        <StatCard title="Rejected" value={workflows.filter((w) => w.status === "REJECTED").length} hint="This period" accentColor="danger" icon={<XCircle className="h-4 w-4" />} />
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(["pending", "all"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm transition ${tab === t ? "bg-accent/20 font-medium text-accent" : "text-slate-400 hover:text-white"}`}
          >
            {t === "pending" ? "Pending" : "All workflows"}
          </button>
        ))}
      </div>

      {/* Workflows */}
      <div className="space-y-3">
        {workflows.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <CheckCircle className="h-10 w-10 text-slate-600" />
            <p className="text-sm text-slate-500">No approval workflows yet.</p>
          </div>
        )}
        {workflows.map((w) => (
          <div key={w.id} className="glass card-hover rounded-2xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-semibold text-white">{w.title}</p>
                  <StatusBadge status={w.status} />
                </div>
                {w.order?.poNumber && (
                  <p className="mt-0.5 text-xs text-slate-500">Order: {w.order.poNumber}</p>
                )}
                <p className="mt-0.5 text-xs text-slate-600">
                  Step {w.currentStep + 1} of {w.steps.length} ·{" "}
                  {new Date(w.createdAt).toLocaleDateString()}
                </p>
              </div>
              {w.status === "PENDING" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => { setActWorkflow(w); setActType("approve"); }}
                    className="flex items-center gap-1.5 rounded-xl bg-success/10 px-3 py-2 text-xs font-medium text-success transition hover:bg-success/20"
                  >
                    <CheckCircle className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    onClick={() => { setActWorkflow(w); setActType("reject"); }}
                    className="flex items-center gap-1.5 rounded-xl bg-danger/10 px-3 py-2 text-xs font-medium text-danger transition hover:bg-danger/20"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              )}
            </div>

            {/* Step chain */}
            <div className="mt-4 flex items-center gap-1 overflow-x-auto">
              {w.steps.map((step, idx) => (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`rounded-lg px-3 py-1.5 text-xs ${
                      step.status === "APPROVED" ? "bg-success/10 text-success" :
                      step.status === "REJECTED" ? "bg-danger/10 text-danger" :
                      idx === w.currentStep ? "bg-warning/10 text-warning" : "bg-white/5 text-slate-500"
                    }`}
                  >
                    <p className="font-medium">{step.role.replace(/_/g, " ")}</p>
                    {step.approver && <p className="text-[10px] opacity-70">{step.approver.name ?? step.approver.email}</p>}
                  </div>
                  {idx < w.steps.length - 1 && <ChevronRight className="h-3 w-3 shrink-0 text-slate-600" />}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Act modal */}
      <Modal
        open={!!actWorkflow}
        onClose={() => setActWorkflow(null)}
        title={actType === "approve" ? "Approve workflow" : "Reject workflow"}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            {actType === "approve"
              ? "Approving will advance this workflow to the next step or mark it complete."
              : "Rejecting will close this workflow. This cannot be undone."}
          </p>
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-slate-500">
              <MessageSquare className="mr-1 inline h-3 w-3" /> Comment (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Add a comment…"
              className="mt-1.5 w-full resize-none rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-accent/40 focus:ring"
            />
          </div>
          <button
            onClick={onAct}
            disabled={acting}
            className={`w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
              actType === "approve"
                ? "bg-success/20 text-success hover:bg-success/30"
                : "bg-danger/20 text-danger hover:bg-danger/30"
            }`}
          >
            {acting ? "Processing…" : actType === "approve" ? "Confirm Approve" : "Confirm Reject"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
