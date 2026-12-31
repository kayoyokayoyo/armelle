import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { CreateClientForm } from "@/components/private/lawyer/create-client-form";
import {
  ClientsListManager,
  type ClientListRow,
} from "@/components/private/lawyer/clients-list-manager";

export const metadata = { title: "Clients" };

export default async function ClientsListPage({
  searchParams,
}: {
  searchParams: Promise<{ nouveau?: string }>;
}) {
  await requireLawyer();
  const params = await searchParams;
  const openModal = params.nouveau === "1";
  const supabase = await createSupabaseServerClient();
  let clients: ClientListRow[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("clients")
      .select(
        "id, client_code, client_type, display_name, email, phone, portal_status, created_at"
      )
      .eq("is_archived", false)
      .order("created_at", { ascending: false });

    clients = (data ?? []) as ClientListRow[];
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Gestion"
        title="Clients"
        actions={<CreateClientForm defaultOpen={openModal} />}
      />
      <ClientsListManager clients={clients} />
    </div>
  );
}
