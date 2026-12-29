import Link from "next/link";
import { ArrowRight, FolderKanban } from "lucide-react";
import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  EmptyBlock,
  PageHeader,
  Panel,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";
import { CASE_STATUS_LABELS, type CaseStatusValue } from "@/types/private";

export const metadata = { title: "Mes dossiers" };

export default async function ClientCasesPage() {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();

  let cases: Array<{
    id: string;
    reference: string;
    title: string;
    status: CaseStatusValue;
    client_summary: string | null;
    updated_at: string;
    legal_domains: { name: string } | null;
    legal_case_types: { name: string } | null;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from("legal_cases")
      .select(
        "id, reference, title, status, client_summary, updated_at, legal_domains(name), legal_case_types(name)"
      )
      .eq("client_id", session.clientId)
      .eq("is_visible_to_client", true)
      .order("updated_at", { ascending: false });
    cases = (data ?? []) as unknown as typeof cases;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Espace Client"
        title="Mes dossiers"
        description="Consultez l'état d'avancement et les informations publiées par votre avocat."
      />
      <Panel>
        {cases.length === 0 ? (
          <EmptyBlock
            icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
            title="Aucun dossier disponible"
            description="Aucun dossier n'est encore partagé sur votre espace."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {cases.map((c) => {
              const meta = CASE_STATUS_LABELS[c.status];
              return (
                <Link
                  key={c.id}
                  href={`/espace-client/dossiers/${c.id}`}
                  className="group flex flex-col rounded-2xl border border-slate-200 bg-[#f8fafc] p-5 transition-all hover:border-gold-400/80 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[0.7rem] font-bold uppercase tracking-wider text-gold-600">
                      {c.reference}
                    </span>
                    <StatusBadge label={meta.label} tone={meta.tone} />
                  </div>
                  <h2 className="mt-3 font-display text-lg font-bold text-navy-950 group-hover:text-gold-600">
                    {c.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {c.legal_domains?.name ?? "—"} ·{" "}
                    {c.legal_case_types?.name ?? "—"}
                  </p>
                  {c.client_summary && (
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {c.client_summary}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-4 text-[0.72rem] text-slate-400">
                    <span>Mis à jour le {formatDateFr(c.updated_at)}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-gold-600"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
