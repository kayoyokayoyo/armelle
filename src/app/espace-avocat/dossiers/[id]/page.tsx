import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  PageHeader,
  Panel,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";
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
    .select(
      "*, clients(id, display_name), legal_domains(name), legal_case_types(name)"
    )
    .eq("id", id)
    .maybeSingle();

  if (!caseRecord) notFound();

  const [stepsRes, partiesRes, eventsRes, notesRes, statusHistRes, docsRes] =
    await Promise.all([
      caseRecord.workflow_template_id
        ? supabase
            .from("workflow_steps")
            .select("id, label, sort_order")
            .eq("workflow_template_id", caseRecord.workflow_template_id)
            .order("sort_order")
        : Promise.resolve({ data: [] }),
      supabase
        .from("case_parties")
        .select("*")
        .eq("case_id", id)
        .order("created_at"),
      supabase
        .from("case_events")
        .select("*")
        .eq("case_id", id)
        .order("event_date", { ascending: false }),
      supabase
        .from("case_notes")
        .select("*")
        .eq("case_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("case_status_history")
        .select("*")
        .eq("case_id", id)
        .order("changed_at", { ascending: false }),
      supabase
        .from("documents")
        .select("id, title, visibility, review_status, created_at")
        .eq("case_id", id)
        .order("created_at", { ascending: false }),
    ]);

  const statusMeta = CASE_STATUS_LABELS[caseRecord.status as CaseStatusValue];
  const clientInfo = caseRecord.clients as unknown as {
    id: string;
    display_name: string;
  } | null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Dossier ${caseRecord.reference}`}
        title={caseRecord.title}
        description={`Client : ${clientInfo?.display_name ?? "—"} · Ouvert le ${formatDateFr(
          caseRecord.opened_at
        )}`}
        actions={
          <>
            <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
            <Link href="/espace-avocat/dossiers" className="btn-secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Dossiers</span>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 xl:col-span-9">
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
        <div className="space-y-6 lg:col-span-4 xl:col-span-3">
          <Panel title="Informations">
            <dl className="divide-y divide-border-subtle text-xs">
              <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                <dt className="text-muted-soft">Client</dt>
                <dd className="truncate text-right font-semibold text-foreground">
                  {clientInfo ? (
                    <Link
                      href={`/espace-avocat/clients/${clientInfo.id}`}
                      className="text-action-500 hover:underline"
                    >
                      {clientInfo.display_name}
                    </Link>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-soft">Juridiction</dt>
                <dd className="truncate text-right font-medium text-foreground">
                  {caseRecord.jurisdiction || "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-soft">N° de rôle</dt>
                <dd className="truncate text-right font-medium text-foreground">
                  {caseRecord.role_number || "—"}
                </dd>
              </div>
              <div className="py-2.5 last:pb-0">
                <dt className="text-muted-soft">Prochaine action</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {caseRecord.next_action || "—"}
                </dd>
              </div>
            </dl>
          </Panel>

          <Panel
            title={`Documents (${docsRes.data?.length ?? 0})`}
            action={
              <Link
                href="/espace-avocat/documents"
                className="inline-flex items-center gap-1 text-xs font-semibold text-action-500 hover:underline"
              >
                <span>Gérer</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
            contentClassName="p-0 sm:p-0"
          >
            {!docsRes.data || docsRes.data.length === 0 ? (
              <div className="p-5">
                <p className="text-xs text-muted-soft">
                  Aucun document rattaché.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border-subtle">
                {docsRes.data.map((d) => (
                  <div key={d.id} className="px-5 py-3 text-xs">
                    <p className="truncate font-semibold text-foreground">
                      {d.title}
                    </p>
                    <p className="mt-0.5 text-muted-soft">
                      {d.visibility === "shared" ? "Partagé client" : "Privé"}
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
