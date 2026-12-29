import Link from "next/link";
import { notFound } from "next/navigation";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader, Panel, StatusBadge, formatDateFr } from "@/components/private/ui";
import { CaseDetailClient } from "@/components/private/lawyer/case-detail-client";
import { CASE_STATUS_LABELS, type CaseStatusValue } from "@/types/private";

export const metadata = { title: "Détail dossier" };

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireLawyer();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data: caseRecord } = await supabase
    .from("legal_cases")
    .select("*, clients(id, display_name), legal_domains(name), legal_case_types(name)")
    .eq("id", id)
    .maybeSingle();

  if (!caseRecord) notFound();

  const [stepsRes, partiesRes, eventsRes, notesRes, statusHistRes, docsRes] = await Promise.all([
    caseRecord.workflow_template_id
      ? supabase
          .from("workflow_steps")
          .select("id, label, sort_order")
          .eq("workflow_template_id", caseRecord.workflow_template_id)
          .order("sort_order")
      : Promise.resolve({ data: [] }),
    supabase.from("case_parties").select("*").eq("case_id", id).order("created_at"),
    supabase.from("case_events").select("*").eq("case_id", id).order("event_date", { ascending: false }),
    supabase.from("case_notes").select("*").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("case_status_history").select("*").eq("case_id", id).order("changed_at", { ascending: false }),
    supabase.from("documents").select("id, title, visibility, review_status, created_at").eq("case_id", id).order("created_at", { ascending: false }),
  ]);

  const statusMeta = CASE_STATUS_LABELS[caseRecord.status as CaseStatusValue];
  const clientInfo = caseRecord.clients as unknown as { id: string; display_name: string } | null;

  return (
    <div>
      <PageHeader
        title={`${caseRecord.reference} — ${caseRecord.title}`}
        description={`Client : ${clientInfo?.display_name ?? "—"} · Ouvert le ${formatDateFr(caseRecord.opened_at)}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
            <Link href="/espace-avocat/dossiers" className="rounded-[4px] border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold">
              ← Dossiers
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <CaseDetailClient
            caseRecord={{
              id: caseRecord.id,
              status: caseRecord.status as CaseStatusValue,
              current_step_id: caseRecord.current_step_id,
              client_summary: caseRecord.client_summary,
              is_visible_to_client: caseRecord.is_visible_to_client,
            }}
            workflowSteps={stepsRes.data ?? []}
            parties={partiesRes.data ?? []}
            events={eventsRes.data ?? []}
            notes={notesRes.data ?? []}
            statusHistory={statusHistRes.data ?? []}
          />
        </div>
        <div className="space-y-4 lg:col-span-3">
          <Panel title="Informations">
            <dl className="space-y-2.5 text-xs">
              <div>
                <dt className="text-slate-500">Client</dt>
                <dd className="font-semibold text-navy-950">
                  {clientInfo ? (
                    <Link href={`/espace-avocat/clients/${clientInfo.id}`} className="hover:text-gold-600">
                      {clientInfo.display_name}
                    </Link>
                  ) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Juridiction</dt>
                <dd className="font-medium text-navy-950">{caseRecord.jurisdiction || "—"}</dd>
              </div>
              <div>
                <dt className="text-slate-500">N° de rôle</dt>
                <dd className="font-medium text-navy-950">{caseRecord.role_number || "—"}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Prochaine action</dt>
                <dd className="font-medium text-navy-950">{caseRecord.next_action || "—"}</dd>
              </div>
            </dl>
          </Panel>
          <Panel
            title={`Documents (${docsRes.data?.length ?? 0})`}
            action={<Link href="/espace-avocat/documents" className="text-xs font-semibold text-gold-600">Gérer</Link>}
          >
            {!docsRes.data || docsRes.data.length === 0 ? (
              <p className="text-xs text-slate-500">Aucun document rattaché.</p>
            ) : (
              <div className="space-y-2">
                {docsRes.data.map((d) => (
                  <div key={d.id} className="rounded-[4px] border border-slate-100 p-2 text-xs">
                    <p className="font-semibold text-navy-950 truncate">{d.title}</p>
                    <p className="text-slate-500">{d.visibility === "shared" ? "Partagé client" : "Privé"}</p>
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
