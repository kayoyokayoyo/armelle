import Link from "next/link";
import { FolderKanban, Search } from "lucide-react";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  EmptyBlock,
  PageHeader,
  Panel,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";
import { CreateCaseForm } from "@/components/private/lawyer/create-case-form";
import {
  CASE_STATUS_LABELS,
  PRIORITY_LABELS,
  type CasePriority,
  type CaseStatusValue,
} from "@/types/private";

export const metadata = { title: "Dossiers" };

export default async function CasesListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await requireLawyer();
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const statusFilter = params.status?.trim() || "";

  const supabase = await createSupabaseServerClient();
  let cases: Array<{
    id: string;
    reference: string;
    title: string;
    status: CaseStatusValue;
    priority: CasePriority;
    updated_at: string;
    clients: { display_name: string } | null;
    legal_domains: { name: string } | null;
    legal_case_types: { name: string } | null;
  }> = [];
  let clients: Array<{ id: string; display_name: string }> = [];
  let domains: Array<{ id: string; name: string }> = [];
  let caseTypes: Array<{ id: string; name: string }> = [];

  if (supabase) {
    let query = supabase
      .from("legal_cases")
      .select(
        "id, reference, title, status, priority, updated_at, clients(display_name), legal_domains(name), legal_case_types(name)"
      )
      .order("updated_at", { ascending: false });

    if (q) {
      query = query.or(`reference.ilike.%${q}%,title.ilike.%${q}%`);
    }
    if (statusFilter) {
      query = query.eq("status", statusFilter);
    }

    const [casesRes, clientsRes, domainsRes, typesRes] = await Promise.all([
      query,
      supabase
        .from("clients")
        .select("id, display_name")
        .eq("is_archived", false)
        .order("display_name"),
      supabase
        .from("legal_domains")
        .select("id, name")
        .eq("is_active", true)
        .order("sort_order"),
      supabase
        .from("legal_case_types")
        .select("id, name")
        .eq("is_active", true)
        .order("sort_order"),
    ]);

    cases = (casesRes.data ?? []) as unknown as typeof cases;
    clients = clientsRes.data ?? [];
    domains = domainsRes.data ?? [];
    caseTypes = typesRes.data ?? [];
  }

  return (
    <div>
      <PageHeader
        eyebrow="Espace Avocat"
        title="Dossiers juridiques"
        description="Système unifié de gestion des dossiers : statuts généraux, étapes de workflow, parties, pièces et historiques."
        actions={
          <CreateCaseForm
            clients={clients}
            domains={domains}
            caseTypes={caseTypes}
          />
        }
      />

      <Panel>
        <form className="mb-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-soft"
              aria-hidden="true"
            />
            <input
              name="q"
              defaultValue={q}
              placeholder="Rechercher par référence ou intitulé..."
              className="h-[42px] w-full rounded-md border border-border-strong bg-white pl-10 pr-4 text-sm text-foreground placeholder:text-muted-soft transition-colors focus:border-action-500 focus:outline-none"
            />
          </div>
          <select
            name="status"
            defaultValue={statusFilter}
            className="h-[42px] rounded-md border border-border-strong bg-white px-3.5 text-sm text-foreground transition-colors focus:border-action-500 focus:outline-none"
          >
            <option value="">Tous les statuts</option>
            {Object.entries(CASE_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary">
            Filtrer
          </button>
        </form>

        {cases.length === 0 ? (
          <EmptyBlock
            icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
            title="Aucun dossier trouvé"
            description="Ouvrez un dossier rattaché à un client pour activer le suivi complet."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border-subtle bg-surface text-[0.7rem] font-semibold uppercase tracking-wider text-muted-soft">
                <tr>
                  <th className="py-3 pl-3 pr-4">Référence</th>
                  <th className="py-3 pr-4">Intitulé</th>
                  <th className="py-3 pr-4">Client</th>
                  <th className="py-3 pr-4">Domaine / Prestation</th>
                  <th className="py-3 pr-4">Priorité</th>
                  <th className="py-3 pr-4">Statut</th>
                  <th className="py-3 pr-3">Mise à jour</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {cases.map((c) => {
                  const statusMeta = CASE_STATUS_LABELS[c.status];
                  const prioMeta = PRIORITY_LABELS[c.priority];
                  return (
                    <tr
                      key={c.id}
                      className="transition-colors hover:bg-surface/70"
                    >
                      <td className="py-3.5 pl-3 pr-4 text-xs font-bold text-action-600">
                        {c.reference}
                      </td>
                      <td className="py-3.5 pr-4">
                        <Link
                          href={`/espace-avocat/dossiers/${c.id}`}
                          className="font-semibold text-foreground transition-colors hover:text-action-600"
                        >
                          {c.title}
                        </Link>
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-medium text-foreground">
                        {c.clients?.display_name ?? "—"}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-muted">
                        <div className="font-medium text-foreground">
                          {c.legal_domains?.name ?? "—"}
                        </div>
                        <div className="text-muted-soft">
                          {c.legal_case_types?.name ?? ""}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge
                          label={prioMeta.label}
                          tone={prioMeta.tone}
                        />
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge
                          label={statusMeta.label}
                          tone={statusMeta.tone}
                        />
                      </td>
                      <td className="py-3.5 pr-3 text-xs text-muted-soft">
                        {formatDateFr(c.updated_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
