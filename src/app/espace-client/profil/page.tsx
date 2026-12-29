import Link from "next/link";
import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader, Panel } from "@/components/private/ui";
import { ProfileSettingsForm } from "@/components/private/profile-settings-form";

export const metadata = { title: "Mon profil" };

export default async function ClientProfilePage() {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();

  let profile: { phone: string | null; timezone: string } = { phone: null, timezone: session.timezone };
  if (supabase) {
    const { data } = await supabase.from("profiles").select("phone, timezone").eq("id", session.userId).maybeSingle();
    if (data) profile = data;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mon profil"
        description="Consultez et mettez à jour vos coordonnées autorisées et votre mot de passe."
      />
      <ProfileSettingsForm
        fullName={session.fullName}
        email={session.email}
        phone={profile.phone}
        timezone={profile.timezone}
      />
      <Panel title="Sécurité & mot de passe">
        <p className="text-xs text-slate-600 mb-3">
          Pour modifier votre mot de passe, utilisez le formulaire dédié sécurisé.
        </p>
        <Link
          href="/reinitialiser-mot-de-passe"
          className="inline-flex rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-950 hover:bg-slate-50"
        >
          Changer mon mot de passe
        </Link>
      </Panel>
    </div>
  );
}
