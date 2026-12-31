"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CheckSquare } from "lucide-react";
import {
  createTaskAction,
  updateTaskStatusAction,
} from "@/app/espace-avocat/actions";
import { DataTableToolbar } from "@/components/private/data-table-toolbar";
import {
  EmptyBlock,
  FeedbackBanner,
  LoadingButton,
  Panel,
  StatusBadge,
  UnderlineTabs,
  formatDateFr,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/private/ui";
import { cn } from "@/lib/utils";
import {
  PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  type CasePriority,
  type TaskStatus,
} from "@/types/private";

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
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [statusTab, setStatusTab] = React.useState<
    "all" | "todo" | "in_progress" | "completed"
  >("all");
  const [priorityFilter, setPriorityFilter] = React.useState("");

  const counts = React.useMemo(
    () => ({
      all: tasks.length,
      todo: tasks.filter((t) => t.status === "todo").length,
      in_progress: tasks.filter((t) => t.status === "in_progress").length,
      completed: tasks.filter((t) => t.status === "completed").length,
    }),
    [tasks]
  );

  const filteredTasks = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (statusTab !== "all" && t.status !== statusTab) return false;
      if (priorityFilter && t.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        (t.legal_cases?.reference ?? "").toLowerCase().includes(q) ||
        (t.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [tasks, search, statusTab, priorityFilter]);

  return (
    <div className="space-y-6">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      )}

      <Panel title="Nouvelle tâche ou échéance">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            setBusy(true);
            setFeedback(null);
            const res = await createTaskAction(new FormData(form));
            setBusy(false);
            setFeedback({
              tone: res.ok ? "success" : "error",
              message: res.message,
            });
            if (res.ok) {
              form.reset();
              router.refresh();
            }
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <input
              name="title"
              required
              placeholder="Intitulé de la tâche *"
              className={`${inputClass} sm:col-span-2`}
            />
            <select name="case_id" className={selectClass}>
              <option value="">Sans dossier lié</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.reference} — {c.title}
                </option>
              ))}
            </select>
            <select
              name="priority"
              defaultValue="normal"
              className={selectClass}
            >
              <option value="low">Faible</option>
              <option value="normal">Normale</option>
              <option value="high">Élevée</option>
              <option value="urgent">Urgente</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <input
              name="due_at"
              type="datetime-local"
              className={inputClass}
            />
            <label className="flex items-center gap-2 text-xs text-[#4A5A6B] sm:col-span-2">
              <input
                type="checkbox"
                name="is_legal_deadline"
                className="h-4 w-4 rounded border-[#CFD9E4] text-[#2E68A6] focus:ring-[#2E68A6]"
              />
              Délai juridique impératif
            </label>
          </div>

          <textarea
            name="description"
            rows={2}
            placeholder="Précisions…"
            className={textareaClass}
          />

          <div className="flex justify-end border-t border-[#E4EAF1] pt-4">
            <LoadingButton
              type="submit"
              loading={busy}
              loadingText="Ajout…"
              className="btn-primary"
            >
              Ajouter la tâche
            </LoadingButton>
          </div>
        </form>
      </Panel>

      <Panel contentClassName="p-0 sm:p-0">
        <div className="px-5 pt-4 sm:px-6">
          <UnderlineTabs
            activeKey={statusTab}
            onChange={setStatusTab}
            tabs={[
              { key: "all", label: "Toutes", count: counts.all },
              { key: "todo", label: "À faire", count: counts.todo },
              { key: "in_progress", label: "En cours", count: counts.in_progress },
              { key: "completed", label: "Terminées", count: counts.completed },
            ]}
          />
        </div>

        <DataTableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Rechercher par intitulé ou référence dossier…"
          resultCount={filteredTasks.length}
          resultLabel="tâche"
          onReset={() => {
            setSearch("");
            setStatusTab("all");
            setPriorityFilter("");
          }}
          filters={[
            {
              key: "priority",
              label: "Priorité",
              value: priorityFilter,
              onChange: setPriorityFilter,
              placeholder: "Toutes priorités",
              options: Object.entries(PRIORITY_LABELS).map(([k, v]) => ({
                value: k,
                label: v.label,
              })),
            },
          ]}
        />

        <div className="p-5 sm:p-6">
          {filteredTasks.length === 0 ? (
            <EmptyBlock
              icon={<CheckSquare className="h-5 w-5" aria-hidden="true" />}
              title="Aucune tâche trouvée"
              description="Ajustez vos filtres ou ajoutez une nouvelle tâche."
            />
          ) : (
            <div className="space-y-2.5">
              {filteredTasks.map((t) => {
                const st = TASK_STATUS_LABELS[t.status];
                const pr = PRIORITY_LABELS[t.priority];
                const isOverdue =
                  Boolean(t.due_at) &&
                  (t.status === "todo" || t.status === "in_progress") &&
                  new Date(t.due_at as string).getTime() < Date.now();
                return (
                  <div
                    key={t.id}
                    className={cn(
                      "flex flex-col gap-3 rounded-xl border p-4 transition-colors sm:flex-row sm:items-center sm:justify-between",
                      isOverdue
                        ? "border-[#F2BFC0] bg-[#FEF0F0]/55"
                        : "border-[#E4EAF1] bg-white hover:border-[#CFD9E4] hover:bg-[#F8FAFC]"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={cn(
                            "text-sm font-semibold",
                            t.status === "completed"
                              ? "text-[#8594A6] line-through"
                              : "text-[#18293A]"
                          )}
                        >
                          {t.title}
                        </p>
                        <StatusBadge label={pr.label} tone={pr.tone} />
                        {t.is_legal_deadline && (
                          <StatusBadge label="Délai juridique" tone="error" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {t.legal_cases ? (
                          <span className="font-mono font-semibold text-[#2E68A6]">
                            {t.legal_cases.reference} ·{" "}
                          </span>
                        ) : null}
                        Échéance : {formatDateFr(t.due_at, true)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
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
                          className="btn-secondary"
                        >
                          <CheckCircle2
                            className="h-4 w-4 text-[#0F7652]"
                            aria-hidden="true"
                          />
                          <span>Terminer</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
