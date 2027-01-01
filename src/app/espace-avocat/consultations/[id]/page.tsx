import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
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
        eyebrow={`Consultation · ${consultation.reference_id}`}
        title={consultation.requester_name}
        description={consultation.domain_label}
        actions={
          <Link href="/espace-avocat/consultations" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Consultations</span>
          </Link>
        }
      />
      <ConsultationDetailClient consultation={consultation} />
    </div>
  );
}
