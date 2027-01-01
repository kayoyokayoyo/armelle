import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FolderKanban } from "lucide-react";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  EmptyBlock,
  PageHeader,
  Panel,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";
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

  const [{ data: client }, { data: invitations }, { data: cases }] =
    await Promise.all([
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
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Fiche client · ${client.client_code}`}
        title={client.display_name}
        description={
          client.client_type === "company"
            ? "Entreprise / Organisation"
            : "Particulier"
        }
        actions={
          <Link href="/espace-avocat/clients" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Clients</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ClientDetailActions
            client={client}
            invitations={invitations ?? []}
          />
        </div>
        <div className="lg:col-span-4">
          <Panel
            title={`Dossiers associés (${cases?.length ?? 0})`}
            contentClassName="p-0 sm:p-0"
          >
            {!cases || cases.length === 0 ? (
              <div className="p-5">
                <EmptyBlock
                  icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
                  title="Aucun dossier associé"
                />
              </div>
            ) : (
              <div className="divide-y divide-border-subtle">
                {cases.map((c) => {
                  const meta = CASE_STATUS_LABELS[c.status as CaseStatusValue];
                  return (
                    <Link
                      key={c.id}
                      href={`/espace-avocat/dossiers/${c.id}`}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface/60"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {c.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted-soft">
                          <span className="font-mono font-medium text-action-500">
                            {c.reference}
                          </span>{" "}
                          · {formatDateFr(c.updated_at)}
                        </p>
                      </div>
                      <StatusBadge label={meta.label} tone={meta.tone} />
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
