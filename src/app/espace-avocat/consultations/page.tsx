import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { ConsultationsManager } from "@/components/private/lawyer/consultations-manager";

export const metadata = { title: "Consultations" };

export default async function ConsultationsPage() {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let requests: Parameters<typeof ConsultationsManager>[0]["requests"] = [];
  if (supabase) {
    const { data } = await supabase
      .from("consultation_requests")
      .select("*")
      .order("created_at", { ascending: false });
    requests = (data ?? []) as typeof requests;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Gestion"
        title="Consultations"
        description="Examinez les demandes reçues, précisez les modalités et répondez aux clients."
      />
      <ConsultationsManager requests={requests} />
    </div>
  );
}
