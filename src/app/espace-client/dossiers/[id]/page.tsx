import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader, Panel, StatusBadge, formatDateFr } from "@/components/private/ui";
import { CASE_STATUS_LABELS, type CaseStatusValue } from "@/types/private";

export const metadata = { title: "Détail de mon dossier" };

export default async function ClientCaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireClient();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data: caseRecord } = await supabase
    .from("legal_cases")
    .select("id, reference, title, status, client_summary, opened_at, updated_at, legal_domains(name), legal_case_types(name), workflow_steps(client_visible_label, label)")
    .eq("id", id)
    .eq("client_id", session.clientId)
    .eq("is_visible_to_client", true)
    .maybeSingle();

  if (!caseRecord) notFound();

  const { data: events } = await supabase
    .from("case_events")
    .select("id, title, description, event_date")
    .eq("case_id", id)
    .eq("is_visible_to_client", true)
    .order("event_date", { ascending: false });

  const statusMeta = CASE_STATUS_LABELS[caseRecord.status as CaseStatusValue];
  const stepRel = caseRecord.workflow_steps as unknown as { client_visible_label?: string | null; label?: string } | null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Dossier ${caseRecord.reference}`}
        title={caseRecord.title}
        description={`Ouvert le ${formatDateFr(caseRecord.opened_at)} · Mis à jour le ${formatDateFr(caseRecord.updated_at)}`}
        actions={
          <>
            <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
            <Link href="/espace-client/dossiers" className="btn-secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Dossiers</span>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Panel title="Synthèse communiquée">
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted">
              {caseRecord.client_summary ||
                "Aucune synthèse complémentaire n'a encore été publiée pour ce dossier."}
            </p>
          </Panel>

          <Panel title="Événements publiés" contentClassName="p-0 sm:p-0">
            {!events || events.length === 0 ? (
              <div className="p-5 sm:p-6">
                <p className="text-xs text-muted-soft">
                  Aucun événement publié pour le moment.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border-subtle">
                {events.map((ev) => (
                  <div key={ev.id} className="px-5 py-4 sm:px-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {ev.title}
                      </p>
                      <time className="text-xs text-muted-soft">
                        {formatDateFr(ev.event_date, true)}
                      </time>
                    </div>
                    {ev.description && (
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {ev.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <Panel title="Informations">
            <dl className="divide-y divide-border-subtle text-xs">
              <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                <dt className="text-muted-soft">Référence</dt>
                <dd className="font-mono font-semibold text-action-500">
                  {caseRecord.reference}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-soft">Étape actuelle</dt>
                <dd className="text-right font-semibold text-foreground">
                  {stepRel?.client_visible_label || stepRel?.label || "Suivi en cours"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5 last:pb-0">
                <dt className="text-muted-soft">Statut</dt>
                <dd>
                  <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
                </dd>
              </div>
            </dl>
            <p className="mt-4 rounded-[var(--radius-md)] border border-border-subtle bg-surface px-3.5 py-2.5 text-xs leading-relaxed text-muted-soft">
              Les informations internes du cabinet restent strictement confidentielles.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
