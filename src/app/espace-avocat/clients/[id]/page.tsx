import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FolderKanban } from "lucide-react";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  EmptyBlock,
  PageHeader,
  Panel,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";
import { ClientDetailActions } from "@/components/private/lawyer/client-detail-actions";
import { CASE_STATUS_LABELS, type CaseStatusValue } from "@/types/private";

export const metadata = { title: "Fiche client" };

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireLawyer();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const [{ data: client }, { data: invitations }, { data: cases }] =
    await Promise.all([
      supabase.from("clients").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("client_invitations")
        .select("id, email, status, expires_at, created_at")
        .eq("client_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("legal_cases")
        .select("id, reference, title, status, updated_at")
        .eq("client_id", id)
        .order("updated_at", { ascending: false }),
    ]);

  if (!client) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Fiche client · ${client.client_code}`}
        title={client.display_name}
        description={
          client.client_type === "company"
            ? "Personne morale"
            : "Personne physique"
        }
        actions={
          <Link href="/espace-avocat/clients" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour aux clients</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ClientDetailActions
            client={client}
            invitations={invitations ?? []}
          />
        </div>
        <div className="lg:col-span-4">
          <Panel title={`Dossiers associés (${cases?.length ?? 0})`}>
            {!cases || cases.length === 0 ? (
              <EmptyBlock
                icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
                title="Aucun dossier associé"
                description="Les dossiers ouverts pour ce client apparaîtront ici."
              />
            ) : (
              <div className="space-y-3">
                {cases.map((c) => {
                  const meta = CASE_STATUS_LABELS[c.status as CaseStatusValue];
                  return (
                    <Link
                      key={c.id}
                      href={`/espace-avocat/dossiers/${c.id}`}
                      className="block rounded-xl border border-[#E4EAF1] bg-[#F8FAFC] p-3.5 transition-colors hover:border-[#2E68A6] hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-wider text-[#2E68A6]">
                          {c.reference}
                        </span>
                        <StatusBadge label={meta.label} tone={meta.tone} />
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-[#18293A]">
                        {c.title}
                      </p>
                      <p className="mt-1 text-[0.72rem] text-[#64748B]">
                        Mis à jour le {formatDateFr(c.updated_at)}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
