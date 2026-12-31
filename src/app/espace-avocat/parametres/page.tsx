import Link from "next/link";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  PageHeader,
  Panel,
  formatDateFr,
  tableHeadClass,
  tableRowClass,
} from "@/components/private/ui";
import { ProfileSettingsForm } from "@/components/private/profile-settings-form";
import { SignOutButton } from "@/components/private/sign-out-button";

export const metadata = { title: "Profil & paramètres" };

export default async function LawyerSettingsPage() {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let profile: { phone: string | null; timezone: string } = {
    phone: null,
    timezone: session.timezone,
  };
  let auditLogs: Array<{
    id: string;
    action: string;
    summary: string | null;
    created_at: string;
  }> = [];

  if (supabase) {
    const [pRes, aRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("phone, timezone")
        .eq("id", session.userId)
        .maybeSingle(),
      supabase
        .from("audit_logs")
        .select("id, action, summary, created_at")
        .order("created_at", { ascending: false })
        .limit(20),
    ]);
    if (pRes.data) profile = pRes.data;
    auditLogs = aRes.data ?? [];
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Publication"
        title="Profil et paramètres"
        description="Gérez vos informations professionnelles, la sécurité du compte et consultez le journal d'audit."
      />

      <ProfileSettingsForm
        fullName={session.fullName}
        email={session.email}
        phone={profile.phone}
        timezone={profile.timezone}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel
          title="Sécurité & mot de passe"
          description="Modification sécurisée de vos identifiants."
        >
          <p className="mb-4 text-xs leading-relaxed text-muted">
            Pour modifier votre mot de passe administrateur, utilisez le
            formulaire dédié sécurisé.
          </p>
          <Link href="/reinitialiser-mot-de-passe" className="btn-secondary">
            Changer mon mot de passe
          </Link>
        </Panel>

        <Panel
          title="Session active"
          description="Gestion de la connexion sur cet appareil."
        >
          <p className="mb-4 text-xs leading-relaxed text-muted">
            Fermez votre session administrateur sur cet appareil.
          </p>
          <SignOutButton />
        </Panel>
      </div>

      <Panel
        title="Journal d'audit récent"
        description="Dernières actions enregistrées sur la plateforme."
        contentClassName="p-0 sm:p-0"
      >
        {auditLogs.length === 0 ? (
          <p className="p-6 text-xs text-muted-soft">
            Aucune entrée d&apos;audit enregistrée.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className={tableHeadClass}>
                <tr>
                  <th className="py-3 pl-5 pr-4 sm:pl-6">Action</th>
                  <th className="py-3 pr-4">Résumé</th>
                  <th className="py-3 pr-5 text-right sm:pr-6">Date</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id} className={tableRowClass}>
                    <td className="py-3 pl-5 pr-4 font-mono text-[0.7rem] font-semibold text-action-600 sm:pl-6">
                      {log.action}
                    </td>
                    <td className="py-3 pr-4 text-foreground">
                      {log.summary || "—"}
                    </td>
                    <td className="py-3 pr-5 text-right text-muted-soft whitespace-nowrap sm:pr-6">
                      {formatDateFr(log.created_at, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
