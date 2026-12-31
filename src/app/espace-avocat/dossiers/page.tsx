import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { CreateCaseForm } from "@/components/private/lawyer/create-case-form";
import {
  CasesListManager,
  type CaseListRow,
} from "@/components/private/lawyer/cases-list-manager";

export const metadata = { title: "Dossiers" };

export default async function CasesListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; nouveau?: string }>;
}) {
  await requireLawyer();
  const params = await searchParams;
  const initialQuery = params.q?.trim() || "";
  const initialStatus = params.status?.trim() || "";
  const openModal = params.nouveau === "1";

  const supabase = await createSupabaseServerClient();
  let cases: CaseListRow[] = [];
  let clients: Array<{ id: string; display_name: string }> = [];
  let domains: Array<{ id: string; name: string }> = [];
  let caseTypes: Array<{ id: string; name: string }> = [];

  if (supabase) {
    const [casesRes, clientsRes, domainsRes, typesRes] = await Promise.all([
      supabase
        .from("legal_cases")
        .select(
          "id, reference, title, status, priority, updated_at, clients(display_name), legal_domains(name), legal_case_types(name)"
        )
        .order("updated_at", { ascending: false }),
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

    cases = (casesRes.data ?? []) as unknown as CaseListRow[];
    clients = clientsRes.data ?? [];
    domains = domainsRes.data ?? [];
    caseTypes = typesRes.data ?? [];
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Gestion"
        title="Dossiers juridiques"
        actions={
          <CreateCaseForm
            clients={clients}
            domains={domains}
            caseTypes={caseTypes}
            defaultOpen={openModal}
          />
        }
      />
      <CasesListManager
        cases={cases}
        initialQuery={initialQuery}
        initialStatus={initialStatus}
      />
    </div>
  );
}
