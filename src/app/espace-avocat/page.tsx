import Link from "next/link";
import {
  Calendar,
  FileText,
  FolderKanban,
  Plus,
  Scale,
  UserPlus,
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
  CasesSummaryTabsTable,
  DonutBreakdown,
  QuickActionsGrid,
  type DashboardCaseRow,
} from "@/components/private/admin-widgets";
import {
  CONSULTATION_STATUS_LABELS,
  type CaseStatusValue,
  type ConsultationStatus,
} from "@/types/private";

export const metadata = { title: "Tableau de bord" };

export default async function LawyerDashboardPage() {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();
  const nowIso = new Date().toISOString();

  let activeCasesCount = 0;
  let pendingConsultsCount = 0;
  let pendingDocsCount = 0;
  let upcomingEventsCount = 0;
  let recentCases: DashboardCaseRow[] = [];
  let statusCounts: Record<string, number> = {};
  let pendingConsults: Array<{
    id: string;
    reference_id: string;
    requester_name: string;
    domain_label: string;
    status: ConsultationStatus;
    created_at: string;
  }> = [];

  if (supabase) {
    const [
      casesCountRes,
      consultsCountRes,
      docsCountRes,
      eventsCountRes,
      casesListRes,
      allCasesStatusRes,
      consultsListRes,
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
        .from("calendar_events")
        .select("id", { count: "exact", head: true })
        .neq("status", "cancelled")
        .gte("starts_at", nowIso),
      supabase
        .from("legal_cases")
        .select(
          "id, reference, title, status, updated_at, clients(display_name), legal_domains(name)"
        )
        .order("updated_at", { ascending: false })
        .limit(18),
      supabase.from("legal_cases").select("status"),
      supabase
        .from("consultation_requests")
        .select(
          "id, reference_id, requester_name, domain_label, status, created_at"
        )
        .in("status", ["new", "under_review", "needs_clarification"])
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    activeCasesCount = casesCountRes.count ?? 0;
    pendingConsultsCount = consultsCountRes.count ?? 0;
    pendingDocsCount = docsCountRes.count ?? 0;
    upcomingEventsCount = eventsCountRes.count ?? 0;

    const rawCases = (casesListRes.data ?? []) as unknown as Array<{
      id: string;
      reference: string;
      title: string;
      status: CaseStatusValue;
      updated_at: string;
      clients: { display_name: string } | null;
      legal_domains: { name: string } | null;
    }>;

    recentCases = rawCases.map((c) => ({
      id: c.id,
      reference: c.reference,
      title: c.title,
      status: c.status,
      updated_at: c.updated_at,
      client_name: c.clients?.display_name ?? "—",
      domain_name: c.legal_domains?.name ?? null,
    }));

    const counts: Record<string, number> = {};
    for (const row of allCasesStatusRes.data ?? []) {
      const key = String(row.status);
      counts[key] = (counts[key] ?? 0) + 1;
    }
    statusCounts = counts;

    pendingConsults = (consultsListRes.data ??
      []) as unknown as typeof pendingConsults;
  }

  const donutSegments = [
    {
      label: "En cours & ouverts",
      value: (statusCounts.open ?? 0) + (statusCounts.in_progress ?? 0),
      color: "#2E68A6",
    },
    {
      label: "En attente",
      value:
        (statusCounts.awaiting_client ?? 0) +
        (statusCounts.awaiting_third_party ?? 0),
      color: "#9A5B13",
    },
    {
      label: "Clôturés",
      value: statusCounts.closed ?? 0,
      color: "#0F7652",
    },
    {
      label: "Brouillons & suspendus",
      value: (statusCounts.draft ?? 0) + (statusCounts.on_hold ?? 0),
      color: "#8594A6",
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        eyebrow="Espace Avocat"
        title="Tableau de bord"
        actions={
          <>
            <Link
              href="/espace-avocat/clients?nouveau=1"
              className="btn-secondary flex-1 justify-center sm:flex-none"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Client</span>
            </Link>
            <Link
              href="/espace-avocat/dossiers?nouveau=1"
              className="btn-primary flex-1 justify-center sm:flex-none"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Dossier</span>
            </Link>
          </>
        }
      />

      {/* 4 KPI cards épurées façon Landry Net */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Dossiers actifs"
          value={activeCasesCount}
          href="/espace-avocat/dossiers"
          icon={<FolderKanban className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Consultations"
          value={pendingConsultsCount}
          href="/espace-avocat/consultations"
          tone={pendingConsultsCount > 0 ? "warning" : "default"}
          hint={pendingConsultsCount > 0 ? "À examiner" : "À jour"}
          icon={<Scale className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Documents"
          value={pendingDocsCount}
          href="/espace-avocat/documents"
          tone={pendingDocsCount > 0 ? "info" : "default"}
          hint={pendingDocsCount > 0 ? "À valider" : "Validés"}
          icon={<FileText className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Rendez-vous"
          value={upcomingEventsCount}
          href="/espace-avocat/agenda"
          tone={upcomingEventsCount > 0 ? "info" : "default"}
          hint={upcomingEventsCount > 0 ? "À venir" : "Aucun prévu"}
          icon={<Calendar className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      {/* Actions rapides façon Landry Net */}
      <QuickActionsGrid />

      {/* Grille principale 2 colonnes claire & équilibrée */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <CasesSummaryTabsTable cases={recentCases} />
        </div>

        <div className="space-y-6 lg:col-span-4">
          <Panel
            title="Dernières consultations"
            action={
              <Link
                href="/espace-avocat/consultations"
                className="text-xs font-semibold text-action-500 hover:underline"
              >
                Tout voir
              </Link>
            }
            contentClassName="p-0 sm:p-0"
          >
            {pendingConsults.length === 0 ? (
              <div className="p-5">
                <EmptyBlock
                  icon={<Scale className="h-5 w-5" aria-hidden="true" />}
                  title="Aucune demande en attente"
                />
              </div>
            ) : (
              <div className="divide-y divide-border-subtle">
                {pendingConsults.map((req) => {
                  const meta = CONSULTATION_STATUS_LABELS[req.status];
                  return (
                    <Link
                      key={req.id}
                      href={`/espace-avocat/consultations/${req.id}`}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface/60 sm:px-6"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {req.requester_name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted-soft">
                          {req.domain_label} · {formatDateFr(req.created_at)}
                        </p>
                      </div>
                      <span className="shrink-0">
                        <StatusBadge label={meta.label} tone={meta.tone} />
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </Panel>

          <DonutBreakdown
            title="Répartition des dossiers"
            segments={donutSegments}
            totalLabel="Dossiers"
          />
        </div>
      </div>
    </div>
  );
}
