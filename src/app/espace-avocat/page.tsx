import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  FolderKanban,
  Plus,
  Scale,
  UserPlus,
} from "lucide-react";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ClickableTableRow } from "@/components/private/data-table-toolbar";
import {
  EmptyBlock,
  PageHeader,
  Panel,
  StatCard,
  StatusBadge,
  formatDateFr,
  tableHeadClass,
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
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();
  const nowIso = new Date().toISOString();

  let activeCasesCount = 0;
  let pendingConsultsCount = 0;
  let pendingDocsCount = 0;
  let overdueTasksCount = 0;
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
      tasksCountRes,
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
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .in("status", ["todo", "in_progress"])
        .lt("due_at", nowIso),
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
    overdueTasksCount = tasksCountRes.count ?? 0;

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
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Tableau de bord"
        title={`Bonjour, ${session.fullName}`}
        actions={
          <>
            <Link href="/espace-avocat/clients?nouveau=1" className="btn-secondary">
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Nouveau client</span>
            </Link>
            <Link href="/espace-avocat/dossiers?nouveau=1" className="btn-primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Nouveau dossier</span>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Dossiers actifs"
          value={activeCasesCount}
          href="/espace-avocat/dossiers"
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Consultations"
          value={pendingConsultsCount}
          href="/espace-avocat/consultations"
          tone={pendingConsultsCount > 0 ? "warning" : "default"}
          hint={pendingConsultsCount > 0 ? "À traiter" : undefined}
          icon={<Scale className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Documents à valider"
          value={pendingDocsCount}
          href="/espace-avocat/documents"
          tone={pendingDocsCount > 0 ? "info" : "default"}
          icon={<FileText className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Tâches en retard"
          value={overdueTasksCount}
          href="/espace-avocat/taches"
          tone={overdueTasksCount > 0 ? "error" : "success"}
          hint={overdueTasksCount > 0 ? "Urgent" : "À jour"}
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-5 lg:col-span-8 lg:space-y-6">
          <CasesSummaryTabsTable cases={recentCases} />

          <Panel
            title="Consultations à examiner"
            action={
              <Link
                href="/espace-avocat/consultations"
                className="link-arrow text-xs"
              >
                <span>Tout voir</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
            contentClassName="p-0 sm:p-0"
          >
            {pendingConsults.length === 0 ? (
              <div className="p-6">
                <EmptyBlock
                  icon={<Scale className="h-5 w-5" aria-hidden="true" />}
                  title="Aucune demande en attente"
                  description="Les nouvelles demandes apparaîtront ici."
                />
              </div>
            ) : (
              <div className="overflow-x-auto bg-white">
                <table className="w-full table-fixed text-left text-sm">
                  <thead className={tableHeadClass}>
                    <tr>
                      <th className="w-[24%] py-3 pl-5 pr-2 whitespace-nowrap sm:pl-6">
                        Référence
                      </th>
                      <th className="w-[24%] px-2 py-3 whitespace-nowrap">
                        Demandeur
                      </th>
                      <th className="hidden w-[18%] px-2 py-3 whitespace-nowrap md:table-cell">
                        Domaine
                      </th>
                      <th className="hidden w-[14%] px-2 py-3 whitespace-nowrap sm:table-cell">
                        Date
                      </th>
                      <th className="w-[20%] py-3 pl-2 pr-5 text-right whitespace-nowrap sm:pr-6">
                        Statut
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingConsults.map((req) => {
                      const meta = CONSULTATION_STATUS_LABELS[req.status];
                      return (
                        <ClickableTableRow
                          key={req.id}
                          href={`/espace-avocat/consultations/${req.id}`}
                        >
                          <td className="py-3.5 pl-5 pr-2 sm:pl-6">
                            <span
                              title={req.reference_id}
                              className="block truncate font-mono text-xs font-semibold text-[#2E68A6]"
                            >
                              {req.reference_id}
                            </span>
                          </td>
                          <td className="px-2 py-3.5">
                            <Link
                              href={`/espace-avocat/consultations/${req.id}`}
                              title={req.requester_name}
                              className="block truncate font-semibold text-[#18293A] transition-colors hover:text-[#2E68A6]"
                            >
                              {req.requester_name}
                            </Link>
                          </td>
                          <td className="hidden px-2 py-3.5 md:table-cell">
                            <span className="block truncate text-xs text-[#4A5A6B]">
                              {req.domain_label}
                            </span>
                          </td>
                          <td className="hidden px-2 py-3.5 text-xs text-[#64748B] whitespace-nowrap sm:table-cell">
                            {formatDateFr(req.created_at)}
                          </td>
                          <td className="py-3.5 pl-2 pr-5 text-right sm:pr-6">
                            <StatusBadge label={meta.label} tone={meta.tone} />
                          </td>
                        </ClickableTableRow>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-5 lg:col-span-4 lg:space-y-6">
          <DonutBreakdown
            title="Répartition des dossiers"
            segments={donutSegments}
            totalLabel="Dossiers"
          />

          <QuickActionsGrid />
        </div>
      </div>
    </div>
  );
}
