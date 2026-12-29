import Link from "next/link";
import { Search, Users } from "lucide-react";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  EmptyBlock,
  PageHeader,
  Panel,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";
import { CreateClientForm } from "@/components/private/lawyer/create-client-form";

export const metadata = { title: "Clients" };

export default async function ClientsListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  await requireLawyer();
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const typeFilter = params.type?.trim() || "";

  const supabase = await createSupabaseServerClient();
  let clients: Array<{
    id: string;
    client_code: string;
    client_type: "individual" | "company";
    display_name: string;
    email: string | null;
    phone: string | null;
    portal_status: string | null;
    created_at: string;
  }> = [];

  if (supabase) {
    let query = supabase
      .from("clients")
      .select(
        "id, client_code, client_type, display_name, email, phone, portal_status, created_at"
      )
      .eq("is_archived", false)
      .order("created_at", { ascending: false });

    if (q) {
      query = query.or(
        `display_name.ilike.%${q}%,email.ilike.%${q}%,client_code.ilike.%${q}%`
      );
    }
    if (typeFilter === "individual" || typeFilter === "company") {
      query = query.eq("client_type", typeFilter);
    }

    const { data } = await query;
    clients = (data ?? []) as typeof clients;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Espace Avocat"
        title="Clients"
        description="Gérez les fiches clients (personnes physiques et morales), les invitations et les accès au portail."
        actions={<CreateClientForm />}
      />

      <Panel>
        <form className="mb-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              name="q"
              defaultValue={q}
              placeholder="Rechercher par nom, code ou email..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 transition-colors focus:border-gold-500 focus:outline-none"
            />
          </div>
          <select
            name="type"
            defaultValue={typeFilter}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-950 transition-colors focus:border-gold-500 focus:outline-none"
          >
            <option value="">Tous les types</option>
            <option value="individual">Personnes physiques</option>
            <option value="company">Personnes morales</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-navy-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-800"
          >
            Filtrer
          </button>
        </form>

        {clients.length === 0 ? (
          <EmptyBlock
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            title="Aucun client trouvé"
            description="Créez une fiche client pour gérer ses dossiers et, si nécessaire, lui envoyer une invitation sécurisée."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-[#f8fafc] text-[0.7rem] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 pl-3 pr-4">Code</th>
                  <th className="py-3 pr-4">Nom / Raison sociale</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Contact</th>
                  <th className="py-3 pr-4">Accès portail</th>
                  <th className="py-3 pr-3">Créé le</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clients.map((c) => {
                  const statusTone =
                    c.portal_status === "active"
                      ? "success"
                      : c.portal_status === "invited"
                      ? "warning"
                      : c.portal_status === "suspended" ||
                        c.portal_status === "revoked"
                      ? "error"
                      : "neutral";
                  const statusLabel =
                    c.portal_status === "active"
                      ? "Actif"
                      : c.portal_status === "invited"
                      ? "Invité"
                      : c.portal_status === "suspended"
                      ? "Suspendu"
                      : c.portal_status === "revoked"
                      ? "Révoqué"
                      : "Sans compte";
                  return (
                    <tr
                      key={c.id}
                      className="transition-colors hover:bg-[#f4f7fa]/80"
                    >
                      <td className="py-3.5 pl-3 pr-4 text-xs font-bold text-gold-600">
                        {c.client_code}
                      </td>
                      <td className="py-3.5 pr-4">
                        <Link
                          href={`/espace-avocat/clients/${c.id}`}
                          className="font-semibold text-navy-950 transition-colors hover:text-gold-600"
                        >
                          {c.display_name}
                        </Link>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-600">
                        {c.client_type === "company"
                          ? "Personne morale"
                          : "Personne physique"}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-600">
                        <div className="font-medium text-navy-950">
                          {c.email || "—"}
                        </div>
                        <div className="text-slate-400">{c.phone || ""}</div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge label={statusLabel} tone={statusTone} />
                      </td>
                      <td className="py-3.5 pr-3 text-xs text-slate-500">
                        {formatDateFr(c.created_at)}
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
