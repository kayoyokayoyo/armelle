import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader, Panel, formatDateFr } from "@/components/private/ui";
import { ProfileSettingsForm } from "@/components/private/profile-settings-form";

export const metadata = { title: "Paramètres" };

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
        title="Paramètres et sécurité"
        description="Profil professionnel, préférences de fuseau horaire et journal d'audit des actions sensibles."
      />
      <ProfileSettingsForm
        fullName={session.fullName}
        email={session.email}
        phone={profile.phone}
        timezone={profile.timezone}
      />
      <Panel title="Journal d'audit récent">
        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-500">Aucune entrée d&apos;audit enregistrée.</p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-mono text-[0.7rem] text-gold-600">{log.action}</span>
                  <span className="ml-2 text-navy-950">{log.summary || "—"}</span>
                </div>
                <span className="text-slate-400">{formatDateFr(log.created_at, true)}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
