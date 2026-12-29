import Link from "next/link";
import { notFound } from "next/navigation";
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
        title={`${caseRecord.reference} — ${caseRecord.title}`}
        description={`Ouvert le ${formatDateFr(caseRecord.opened_at)} · Dernière mise à jour le ${formatDateFr(caseRecord.updated_at)}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
            <Link href="/espace-client/dossiers" className="rounded-[4px] border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold">
              ← Mes dossiers
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Panel title="Synthèse communiquée">
            <p className="whitespace-pre-line text-sm text-slate-700">
              {caseRecord.client_summary || "Aucune synthèse complémentaire n'a encore été publiée pour ce dossier."}
            </p>
          </Panel>

          <Panel title="Événements publiés">
            {!events || events.length === 0 ? (
              <p className="text-xs text-slate-500">Aucun événement publié pour le moment.</p>
            ) : (
              <div className="space-y-3">
                {events.map((ev) => (
                  <div key={ev.id} className="border-l-2 border-gold-400 pl-3.5">
                    <p className="text-sm font-semibold text-navy-950">{ev.title}</p>
                    <p className="text-xs text-slate-500">{formatDateFr(ev.event_date, true)}</p>
                    {ev.description && <p className="mt-1 text-sm text-slate-700">{ev.description}</p>}
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <div className="lg:col-span-4">
          <Panel title="Étape actuelle">
            <p className="text-sm font-semibold text-navy-950">
              {stepRel?.client_visible_label || stepRel?.label || "Suivi en cours"}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Les informations internes du cabinet restent strictement confidentielles.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
