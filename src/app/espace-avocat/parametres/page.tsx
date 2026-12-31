import Link from "next/link";
import { Newspaper } from "lucide-react";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader, Panel, formatDateFr } from "@/components/private/ui";
import { ProfileSettingsForm } from "@/components/private/profile-settings-form";

export const metadata = { title: "Profil & paramètres" };

export default async function LawyerSettingsPage() {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let profile: { phone: string | null; timezone: string } = { phone: null, timezone: session.timezone };
  let auditLogs: Array<{ id: string; action: string; summary: string | null; created_at: string }> = [];

  if (supabase) {
    const [pRes, aRes] = await Promise.all([
      supabase.from("profiles").select("phone, timezone").eq("id", session.userId).maybeSingle(),
      supabase.from("audit_logs").select("id, action, summary, created_at").order("created_at", { ascending: false }).limit(20),
    ]);
    if (pRes.data) profile = pRes.data;
    auditLogs = aRes.data ?? [];
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Compte administrateur"
        title="Profil et paramètres"
        description="Profil professionnel, préférences de fuseau horaire, sécurité et accès à la rédaction des actualités publiques."
      />
      <ProfileSettingsForm
        fullName={session.fullName}
        email={session.email}
        phone={profile.phone}
        timezone={profile.timezone}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Sécurité & mot de passe">
          <p className="mb-4 text-xs leading-relaxed text-muted">
            Pour modifier votre mot de passe administrateur, utilisez le formulaire dédié sécurisé.
          </p>
          <Link href="/reinitialiser-mot-de-passe" className="btn-secondary">
            Changer mon mot de passe
          </Link>
        </Panel>

        <Panel title="Actualités & publications">
          <p className="mb-4 text-xs leading-relaxed text-muted">
            Rédigez, modifiez et publiez les actualités juridiques affichées publiquement sur KMA Légal.
          </p>
          <Link href="/espace-avocat/actualites" className="btn-primary">
            <Newspaper className="h-4 w-4" aria-hidden="true" />
            <span>Gérer les actualités</span>
          </Link>
        </Panel>
      </div>

      <Panel title="Journal d'audit récent">
        {auditLogs.length === 0 ? (
          <p className="text-xs text-muted-soft">Aucune entrée d&apos;audit enregistrée.</p>
        ) : (
          <div className="divide-y divide-border-subtle text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-mono text-[0.7rem] text-action-600">{log.action}</span>
                  <span className="ml-2 text-foreground">{log.summary || "—"}</span>
                </div>
                <span className="text-muted-soft">{formatDateFr(log.created_at, true)}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
