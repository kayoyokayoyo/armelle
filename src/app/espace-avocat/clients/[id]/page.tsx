import Link from "next/link";
import { notFound } from "next/navigation";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader, Panel, StatusBadge, formatDateFr } from "@/components/private/ui";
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

  const [{ data: client }, { data: invitations }, { data: cases }] = await Promise.all([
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
    <div>
      <PageHeader
        title={client.display_name}
        description={`Code client : ${client.client_code} · ${client.client_type === "company" ? "Personne morale" : "Personne physique"}`}
        actions={
          <Link
            href="/espace-avocat/clients"
            className="rounded-[4px] border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-950 hover:bg-slate-50"
          >
            ← Retour aux clients
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ClientDetailActions client={client} invitations={invitations ?? []} />
        </div>
        <div className="lg:col-span-4">
          <Panel title={`Dossiers associés (${cases?.length ?? 0})`}>
            {!cases || cases.length === 0 ? (
              <p className="text-xs text-slate-500">Aucun dossier associé à ce client.</p>
            ) : (
              <div className="space-y-3">
                {cases.map((c) => {
                  const meta = CASE_STATUS_LABELS[c.status as CaseStatusValue];
                  return (
                    <Link
                      key={c.id}
                      href={`/espace-avocat/dossiers/${c.id}`}
                      className="block rounded-[4px] border border-slate-200 p-3 hover:border-gold-400"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-gold-600">
                          {c.reference}
                        </span>
                        <StatusBadge label={meta.label} tone={meta.tone} />
                      </div>
                      <p className="mt-1 text-sm font-semibold text-navy-950">{c.title}</p>
                      <p className="mt-1 text-[0.7rem] text-slate-500">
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
