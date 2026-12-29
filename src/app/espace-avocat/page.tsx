import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  FileText,
  FolderKanban,
  MessageSquare,
  Plus,
  Scale,
} from "lucide-react";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  EmptyBlock,
  PageHeader,
  Panel,
  StatCard,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";
import {
  CASE_STATUS_LABELS,
  CONSULTATION_STATUS_LABELS,
  type CaseStatusValue,
  type ConsultationStatus,
} from "@/types/private";

export const metadata = { title: "Tableau de bord" };

export default async function LawyerDashboardPage() {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  const nowIso = new Date().toISOString();

  let activeCasesCount = 0;
  let pendingConsultsCount = 0;
  let pendingDocsCount = 0;
  let overdueTasksCount = 0;
  let recentCases: Array<{
    id: string;
    reference: string;
    title: string;
    status: CaseStatusValue;
    updated_at: string;
    clients: { display_name: string } | null;
  }> = [];
  let pendingConsults: Array<{
    id: string;
    reference_id: string;
    requester_name: string;
    domain_label: string;
    status: ConsultationStatus;
    created_at: string;
  }> = [];
  let upcomingEvents: Array<{
    id: string;
    title: string;
    event_type: string;
    starts_at: string;
    location: string | null;
  }> = [];
  let overdueTasks: Array<{
    id: string;
    title: string;
    due_at: string | null;
    priority: string;
  }> = [];
  let unreadMessagesCount = 0;
  let recentAudit: Array<{
    id: string;
    summary: string | null;
    action: string;
    created_at: string;
  }> = [];

  if (supabase) {
    const [
      casesCountRes,
      consultsCountRes,
      docsCountRes,
      tasksCountRes,
      casesListRes,
      consultsListRes,
      eventsRes,
      tasksListRes,
      unreadMsgRes,
      auditRes,
    ] = await Promise.all([
      supabase
        .from("legal_cases")
        .select("id", { count: "exact", head: true })
        .in("status", [
          "open",
          "in_progress",
          "awaiting_client",
          "awaiting_third_party",
        ]),
      supabase
        .from("consultation_requests")
        .select("id", { count: "exact", head: true })
        .in("status", ["new", "under_review", "needs_clarification"]),
      supabase
        .from("documents")
        .select("id", { count: "exact", head: true })
        .eq("review_status", "pending_review"),
      supabase
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .in("status", ["todo", "in_progress"])
        .lt("due_at", nowIso),
      supabase
        .from("legal_cases")
        .select("id, reference, title, status, updated_at, clients(display_name)")
        .order("updated_at", { ascending: false })
        .limit(5),
      supabase
        .from("consultation_requests")
        .select(
          "id, reference_id, requester_name, domain_label, status, created_at"
        )
        .in("status", ["new", "under_review", "needs_clarification"])
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("calendar_events")
        .select("id, title, event_type, starts_at, location")
        .gte("starts_at", nowIso)
        .neq("status", "cancelled")
        .order("starts_at", { ascending: true })
        .limit(5),
      supabase
        .from("tasks")
        .select("id, title, due_at, priority")
        .in("status", ["todo", "in_progress"])
        .lt("due_at", nowIso)
        .order("due_at", { ascending: true })
        .limit(5),
      supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("sender_role", "CLIENT")
        .neq("delivery_status", "read"),
      supabase
        .from("audit_logs")
        .select("id, summary, action, created_at")
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

    activeCasesCount = casesCountRes.count ?? 0;
    pendingConsultsCount = consultsCountRes.count ?? 0;
    pendingDocsCount = docsCountRes.count ?? 0;
    overdueTasksCount = tasksCountRes.count ?? 0;
    recentCases = (casesListRes.data ?? []) as unknown as typeof recentCases;
    pendingConsults = (consultsListRes.data ??
      []) as unknown as typeof pendingConsults;
    upcomingEvents = (eventsRes.data ?? []) as unknown as typeof upcomingEvents;
    overdueTasks = (tasksListRes.data ?? []) as unknown as typeof overdueTasks;
    unreadMessagesCount = unreadMsgRes.count ?? 0;
    recentAudit = (auditRes.data ?? []) as unknown as typeof recentAudit;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Espace Avocat"
        title={`Bonjour, ${session.fullName}`}
        description="Vue synthétique de l'activité du cabinet et accès rapide aux actions prioritaires."
        actions={
          <>
            <Link
              href="/espace-avocat/clients"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-navy-950 transition-colors hover:border-slate-400 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nouveau client</span>
            </Link>
            <Link
              href="/espace-avocat/dossiers"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-gold-600"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nouveau dossier</span>
            </Link>
          </>
        }
      />

      <div className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <StatCard
          label="Dossiers actifs"
          value={activeCasesCount}
          href="/espace-avocat/dossiers"
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Consultations à examiner"
          value={pendingConsultsCount}
          href="/espace-avocat/consultations"
          tone={pendingConsultsCount > 0 ? "warning" : "default"}
          icon={<Scale className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Documents à examiner"
          value={pendingDocsCount}
          href="/espace-avocat/documents"
          icon={<FileText className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Messages non lus"
          value={unreadMessagesCount}
          href="/espace-avocat/messagerie"
          icon={<MessageSquare className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Tâches en retard"
          value={overdueTasksCount}
          href="/espace-avocat/taches"
          tone={overdueTasksCount > 0 ? "error" : "default"}
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Panel
            title="Derniers dossiers modifiés"
            action={
              <Link
                href="/espace-avocat/dossiers"
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:underline"
              >
                <span>Voir tout</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {recentCases.length === 0 ? (
              <EmptyBlock
                icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
                title="Aucun dossier pour le moment"
                description="Créez votre premier client puis ouvrez un dossier juridique pour démarrer le suivi."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {recentCases.map((c) => {
                  const meta = CASE_STATUS_LABELS[c.status];
                  return (
                    <Link
                      key={c.id}
                      href={`/espace-avocat/dossiers/${c.id}`}
                      className="group -mx-2 flex flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-[#f4f7fa]"
                    >
                      <div className="min-w-0">
                        <p className="text-[0.7rem] font-bold uppercase tracking-wider text-gold-600">
                          {c.reference}
                        </p>
                        <p className="truncate text-sm font-semibold text-navy-950 group-hover:text-gold-600">
                          {c.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Client : {c.clients?.display_name ?? "—"} · Mis à jour
                          le {formatDateFr(c.updated_at)}
                        </p>
                      </div>
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </Link>
                  );
                })}
              </div>
            )}
          </Panel>

          <Panel
            title="Demandes de consultation à examiner"
            action={
              <Link
                href="/espace-avocat/consultations"
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:underline"
              >
                <span>Gérer</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {pendingConsults.length === 0 ? (
              <EmptyBlock
                icon={<Scale className="h-5 w-5" aria-hidden="true" />}
                title="Aucune demande en attente"
                description="Les nouvelles demandes issues du site public ou de l'espace client apparaîtront ici."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingConsults.map((req) => {
                  const meta = CONSULTATION_STATUS_LABELS[req.status];
                  return (
                    <Link
                      key={req.id}
                      href="/espace-avocat/consultations"
                      className="group -mx-2 flex flex-wrap items-center justify-between gap-2 rounded-xl px-2 py-3.5 transition-colors hover:bg-[#f4f7fa]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-950 group-hover:text-gold-600">
                          {req.requester_name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {req.reference_id} · {req.domain_label} ·{" "}
                          {formatDateFr(req.created_at)}
                        </p>
                      </div>
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </Link>
                  );
                })}
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Panel
            title="Audiences et rendez-vous à venir"
            action={
              <Link
                href="/espace-avocat/agenda"
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:underline"
              >
                <span>Agenda</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {upcomingEvents.length === 0 ? (
              <EmptyBlock
                icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
                title="Aucun événement à venir"
                description="Vos audiences et rendez-vous planifiés s'afficheront ici."
              />
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-[#f8fafc] p-3.5"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gold-600">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-950">
                        {ev.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatDateFr(ev.starts_at, true)}
                        {ev.location ? ` · ${ev.location}` : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel
            title="Tâches en retard"
            action={
              <Link
                href="/espace-avocat/taches"
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:underline"
              >
                <span>Voir tout</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {overdueTasks.length === 0 ? (
              <p className="text-xs font-medium text-slate-500">
                Aucune tâche en retard.
              </p>
            ) : (
              <div className="space-y-2.5">
                {overdueTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#ecc1c1] bg-[#fdf0f0]/70 px-3.5 py-2.5"
                  >
                    <span className="truncate text-xs font-semibold text-[#a12626]">
                      {task.title}
                    </span>
                    <span className="shrink-0 text-[0.7rem] font-medium text-[#a12626]">
                      {formatDateFr(task.due_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel
            title="Activité récente"
            action={
              <Activity className="h-4 w-4 text-slate-400" aria-hidden="true" />
            }
          >
            {recentAudit.length === 0 ? (
              <p className="text-xs font-medium text-slate-500">
                Aucune activité journalisée.
              </p>
            ) : (
              <div className="space-y-3">
                {recentAudit.map((entry) => (
                  <div
                    key={entry.id}
                    className="border-l-2 border-gold-300 pl-3.5"
                  >
                    <p className="text-xs font-semibold text-navy-950">
                      {entry.summary || entry.action}
                    </p>
                    <p className="mt-0.5 text-[0.68rem] text-slate-500">
                      {formatDateFr(entry.created_at, true)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
