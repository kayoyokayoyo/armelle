import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  FileText,
  FolderKanban,
  MessageSquare,
} from "lucide-react";
import { requireClient } from "@/lib/auth/session";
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
  CASE_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  type CalendarEventType,
  type CaseStatusValue,
} from "@/types/private";

export const metadata = { title: "Mon tableau de bord" };

export default async function ClientDashboardPage() {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();

  let cases: Array<{
    id: string;
    reference: string;
    title: string;
    status: CaseStatusValue;
    updated_at: string;
  }> = [];
  let sharedDocsCount = 0;
  let appointments: Array<{
    id: string;
    title: string;
    event_type: CalendarEventType;
    starts_at: string;
  }> = [];
  let convCount = 0;

  if (supabase) {
    const [cRes, dRes, aRes, mRes] = await Promise.all([
      supabase
        .from("legal_cases")
        .select("id, reference, title, status, updated_at")
        .eq("client_id", session.clientId)
        .eq("is_visible_to_client", true)
        .order("updated_at", { ascending: false })
        .limit(6),
      supabase
        .from("document_shares")
        .select("id", { count: "exact", head: true })
        .eq("client_id", session.clientId)
        .is("revoked_at", null),
      supabase
        .from("calendar_events")
        .select("id, title, event_type, starts_at")
        .eq("client_id", session.clientId)
        .eq("is_visible_to_client", true)
        .gte("starts_at", new Date().toISOString())
        .neq("status", "cancelled")
        .order("starts_at", { ascending: true })
        .limit(4),
      supabase
        .from("conversations")
        .select("id", { count: "exact", head: true })
        .eq("client_id", session.clientId),
    ]);
    cases = (cRes.data ?? []) as typeof cases;
    sharedDocsCount = dRes.count ?? 0;
    appointments = (aRes.data ?? []) as typeof appointments;
    convCount = mRes.count ?? 0;
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Espace Client"
        title={`Bienvenue, ${session.fullName}`}
        actions={
          <Link href="/espace-client/messagerie" className="btn-primary">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Écrire au cabinet</span>
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Dossiers"
          value={cases.length}
          href="/espace-client/dossiers"
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Documents"
          value={sharedDocsCount}
          href="/espace-client/documents"
          icon={<FileText className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Rendez-vous"
          value={appointments.length}
          href="/espace-client/rendez-vous"
          icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Messages"
          value={convCount}
          href="/espace-client/messagerie"
          icon={<MessageSquare className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-8">
          <Panel
            title="Mes dossiers récents"
            action={
              <Link href="/espace-client/dossiers" className="link-arrow text-xs">
                <span>Tout voir</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
            contentClassName="p-0 sm:p-0"
          >
            {cases.length === 0 ? (
              <div className="p-6">
                <EmptyBlock
                  icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
                  title="Aucun dossier publié"
                  description="Vos dossiers apparaîtront ici dès leur mise à disposition."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className={tableHeadClass}>
                    <tr>
                      <th className="py-3 pl-5 pr-4 sm:pl-6">Référence</th>
                      <th className="py-3 pr-4">Intitulé</th>
                      <th className="py-3 pr-4">Mise à jour</th>
                      <th className="py-3 pr-5 text-right sm:pr-6">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cases.map((c) => {
                      const meta = CASE_STATUS_LABELS[c.status];
                      return (
                        <ClickableTableRow
                          key={c.id}
                          href={`/espace-client/dossiers/${c.id}`}
                        >
                          <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-semibold text-[#2E68A6] whitespace-nowrap sm:pl-6">
                            {c.reference}
                          </td>
                          <td className="py-3.5 pr-4">
                            <Link
                              href={`/espace-client/dossiers/${c.id}`}
                              className="font-semibold text-[#18293A] transition-colors hover:text-[#2E68A6]"
                            >
                              {c.title}
                            </Link>
                          </td>
                          <td className="py-3.5 pr-4 text-xs text-[#64748B] whitespace-nowrap">
                            {formatDateFr(c.updated_at)}
                          </td>
                          <td className="py-3.5 pr-5 text-right whitespace-nowrap sm:pr-6">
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

        <div className="lg:col-span-4">
          <Panel
            title="Prochains rendez-vous"
            action={
              <Link
                href="/espace-client/rendez-vous"
                className="link-arrow text-xs"
              >
                <span>Tout voir</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {appointments.length === 0 ? (
              <EmptyBlock
                icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
                title="Aucun rendez-vous"
                description="Les rendez-vous confirmés s'afficheront ici."
              />
            ) : (
              <div className="space-y-3">
                {appointments.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface/65 p-3.5"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-info-bg text-action-500">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {a.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-soft">
                        {EVENT_TYPE_LABELS[a.event_type]} ·{" "}
                        {formatDateFr(a.starts_at, true)}
                      </p>
                    </div>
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
