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
        .limit(5),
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
    <div>
      <PageHeader
        eyebrow="Espace Client"
        title={`Bienvenue, ${session.fullName}`}
        description="Suivez vos dossiers, consultez vos documents partagés et échangez en toute confidentialité avec Me KABILA MUTEKE ARMEL."
        actions={
          <Link
            href="/espace-client/messagerie"
            className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-gold-600"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Écrire à mon avocat</span>
          </Link>
        }
      />

      <div className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Dossiers accessibles"
          value={cases.length}
          href="/espace-client/dossiers"
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Documents partagés"
          value={sharedDocsCount}
          href="/espace-client/documents"
          icon={<FileText className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Rendez-vous convenus"
          value={appointments.length}
          href="/espace-client/rendez-vous"
          icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Conversations"
          value={convCount}
          href="/espace-client/messagerie"
          icon={<MessageSquare className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Panel
            title="Mes dossiers récents"
            description="Dossiers mis à disposition par votre avocat"
            action={
              <Link
                href="/espace-client/dossiers"
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:underline"
              >
                <span>Voir tout</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {cases.length === 0 ? (
              <EmptyBlock
                icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
                title="Aucun dossier publié"
                description="Vos dossiers apparaîtront ici dès leur mise à disposition par votre avocat."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {cases.map((c) => {
                  const meta = CASE_STATUS_LABELS[c.status];
                  return (
                    <Link
                      key={c.id}
                      href={`/espace-client/dossiers/${c.id}`}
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
                          Mis à jour le {formatDateFr(c.updated_at)}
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

        <div className="lg:col-span-5">
          <Panel
            title="Prochains rendez-vous"
            description="Échéances convenues avec le cabinet"
            action={
              <Link
                href="/espace-client/rendez-vous"
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:underline"
              >
                <span>Voir tout</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {appointments.length === 0 ? (
              <EmptyBlock
                icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
                title="Aucun rendez-vous à venir"
                description="Les rendez-vous confirmés par votre avocat s'afficheront ici."
              />
            ) : (
              <div className="space-y-3">
                {appointments.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-[#f8fafc] p-4"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gold-600">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-950">
                        {a.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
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
