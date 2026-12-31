import { notFound } from "next/navigation";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import {
  ConsultationDetailClient,
  type ConsultationDetailRow,
} from "@/components/private/lawyer/consultation-detail-client";

export const metadata = { title: "Détail consultation" };

export default async function ConsultationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireLawyer();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data } = await supabase
    .from("consultation_requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  const consultation = data as ConsultationDetailRow;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Gestion"
        title={`Consultation ${consultation.reference_id}`}
        description={`Demande de ${consultation.requester_name} · ${consultation.domain_label}.`}
      />
      <ConsultationDetailClient consultation={consultation} />
    </div>
  );
}
