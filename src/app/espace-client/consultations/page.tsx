import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { ClientConsultationsPanel } from "@/components/private/client/client-consultations-panel";

export const metadata = { title: "Mes consultations" };

export default async function ClientConsultationsPage() {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();

  let requests: Parameters<typeof ClientConsultationsPanel>[0]["requests"] = [];
  if (supabase) {
    const { data } = await supabase
      .from("consultation_requests")
      .select("id, reference_id, domain_label, preferred_mode, agreed_mode, status, lawyer_response_public, fees_note, created_at")
      .eq("client_id", session.clientId)
      .order("created_at", { ascending: false });
    requests = (data ?? []) as typeof requests;
  }

  return (
    <div>
      <PageHeader
        title="Mes consultations"
        description="Soumettez une nouvelle demande et suivez les réponses ainsi que les modalités convenues après examen préalable."
      />
      <ClientConsultationsPanel requests={requests} />
    </div>
  );
}
