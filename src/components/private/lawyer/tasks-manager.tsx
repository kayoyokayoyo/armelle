"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createTaskAction, updateTaskStatusAction } from "@/app/espace-avocat/actions";
import { FeedbackBanner, StatusBadge, formatDateFr } from "@/components/private/ui";
import { PRIORITY_LABELS, TASK_STATUS_LABELS, type CasePriority, type TaskStatus } from "@/types/private";

export function TasksManager({
  tasks,
  cases,
}: {
  tasks: Array<{
    id: string;
    title: string;
    description: string | null;
    priority: CasePriority;
    status: TaskStatus;
    due_at: string | null;
    is_legal_deadline: boolean;
    legal_cases: { reference: string; title: string } | null;
  }>;
  cases: Array<{ id: string; reference: string; title: string }>;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  return (
    <div className="space-y-6">
      {feedback && <FeedbackBanner tone={feedback.tone} message={feedback.message} />}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const res = await createTaskAction(new FormData(e.currentTarget));
          setBusy(false);
          setFeedback({ tone: res.ok ? "success" : "error", message: res.message });
          if (res.ok) {
            e.currentTarget.reset();
            router.refresh();
          }
        }}
        className="space-y-3 rounded-xl border border-slate-200 bg-white p-5"
      >
        <h2 className="text-sm font-semibold text-navy-950">Nouvelle tâche ou échéance</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input name="title" required placeholder="Intitulé *" className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
          <select name="case_id" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Sans dossier lié</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>{c.reference} — {c.title}</option>
            ))}
          </select>
          <select name="priority" defaultValue="normal" className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="low">Faible</option>
            <option value="normal">Normale</option>
            <option value="high">Élevée</option>
            <option value="urgent">Urgente</option>
          </select>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input name="due_at" type="datetime-local" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 text-xs text-slate-700 sm:col-span-2">
            <input type="checkbox" name="is_legal_deadline" />
            Délai juridique impératif (validé par l&apos;avocat)
          </label>
        </div>
        <textarea name="description" rows={2} placeholder="Précisions..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" disabled={busy} className="rounded-xl bg-gold-500 px-4 py-2 text-xs font-semibold text-white">
          Ajouter la tâche
        </button>
      </form>

      <div className="space-y-2">
        {tasks.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune tâche enregistrée.</p>
        ) : (
          tasks.map((t) => {
            const st = TASK_STATUS_LABELS[t.status];
            const pr = PRIORITY_LABELS[t.priority];
            const isOverdue = t.due_at && (t.status === "todo" || t.status === "in_progress") && new Date(t.due_at).getTime() < Date.now();
            return (
              <div
                key={t.id}
                className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  isOverdue ? "border-[#ecc1c1] bg-[#fdf0f0]/50" : "border-slate-200 bg-white"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`text-sm font-semibold ${t.status === "completed" ? "line-through text-slate-400" : "text-navy-950"}`}>
                      {t.title}
                    </p>
                    <StatusBadge label={pr.label} tone={pr.tone} />
                    {t.is_legal_deadline && <StatusBadge label="Délai juridique" tone="error" />}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {t.legal_cases ? `${t.legal_cases.reference} · ` : ""}
                    Échéance : {formatDateFr(t.due_at, true)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={st.label} tone={st.tone} />
                  {t.status !== "completed" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        await updateTaskStatusAction(t.id, "completed");
                        setBusy(false);
                        router.refresh();
                      }}
                      className="rounded-xl border border-[#b7dccb] bg-[#eef7f3] px-2.5 py-1 text-xs font-semibold text-[#1b6b4b]"
                    >
                      Terminer
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
