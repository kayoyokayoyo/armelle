import Link from "next/link";
import {
  Calendar,
  FileText,
  FolderKanban,
  MessageSquare,
} from "lucide-react";
import { requireClient } from "@/lib/auth/session";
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
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        eyebrow="Espace Client"
        title="Tableau de bord"
        actions={
          <Link
            href="/espace-client/messagerie"
            className="btn-primary w-full justify-center sm:w-auto"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Écrire au cabinet</span>
          </Link>
        }
      />

      {/* 4 KPI cards épurées façon Landry Net */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Dossiers"
          value={cases.length}
          href="/espace-client/dossiers"
          hint="Suivi en cours"
          icon={<FolderKanban className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Documents"
          value={sharedDocsCount}
          href="/espace-client/documents"
          hint="Pièces partagées"
          icon={<FileText className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Rendez-vous"
          value={appointments.length}
          href="/espace-client/rendez-vous"
          hint="À venir"
          icon={<Calendar className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Messages"
          value={convCount}
          href="/espace-client/messagerie"
          hint="Conversations"
          icon={<MessageSquare className="h-4 w-4" aria-hidden="true" />}
        />
      </div>

      {/* Actions rapides façon Landry Net */}
      <section className="rounded-[var(--radius-lg)] border border-border-subtle bg-white p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-soft">
          Accès rapides
        </h2>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Link
            href="/espace-client/dossiers"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-action-500 px-4 text-xs font-medium text-white shadow-[var(--shadow-primary)] transition-all hover:bg-action-600 whitespace-nowrap"
          >
            <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mes dossiers</span>
          </Link>
          <Link
            href="/espace-client/documents"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-border-strong bg-white px-4 text-xs font-medium text-foreground transition-all hover:border-action-500 hover:bg-surface hover:text-action-500 whitespace-nowrap"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mes documents</span>
          </Link>
          <Link
            href="/espace-client/rendez-vous"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-border-strong bg-white px-4 text-xs font-medium text-foreground transition-all hover:border-action-500 hover:bg-surface hover:text-action-500 whitespace-nowrap"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mes rendez-vous</span>
          </Link>
          <Link
            href="/espace-client/messagerie"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-border-strong bg-white px-4 text-xs font-medium text-foreground transition-all hover:border-action-500 hover:bg-surface hover:text-action-500 whitespace-nowrap"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Messagerie</span>
          </Link>
        </div>
      </section>

      {/* Grille 2 colonnes légère façon Landry Net */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel
          title="Derniers dossiers"
          action={
            <Link
              href="/espace-client/dossiers"
              className="text-xs font-semibold text-action-500 hover:underline"
            >
              Tout voir
            </Link>
          }
          contentClassName="p-0 sm:p-0"
        >
          {cases.length === 0 ? (
            <div className="p-5">
              <EmptyBlock
                icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
                title="Aucun dossier publié"
              />
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {cases.map((c) => {
                const meta = CASE_STATUS_LABELS[c.status];
                return (
                  <Link
                    key={c.id}
                    href={`/espace-client/dossiers/${c.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface/60 sm:px-6"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {c.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-soft">
                        <span className="font-mono font-medium text-action-500">
                          {c.reference}
                        </span>{" "}
                        · {formatDateFr(c.updated_at)}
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

        <Panel
          title="Prochains rendez-vous"
          action={
            <Link
              href="/espace-client/rendez-vous"
              className="text-xs font-semibold text-action-500 hover:underline"
            >
              Tout voir
            </Link>
          }
          contentClassName="p-0 sm:p-0"
        >
          {appointments.length === 0 ? (
            <div className="p-5">
              <EmptyBlock
                icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
                title="Aucun rendez-vous"
              />
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {appointments.map((a) => (
                <Link
                  key={a.id}
                  href={`/espace-client/rendez-vous/${a.id}`}
                  className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface/60 sm:px-6"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-action-100 text-action-500">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {a.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-soft">
                      {EVENT_TYPE_LABELS[a.event_type]} ·{" "}
                      {formatDateFr(a.starts_at, true)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
