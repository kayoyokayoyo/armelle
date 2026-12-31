import Link from "next/link";
import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader, Panel } from "@/components/private/ui";
import { ProfileSettingsForm } from "@/components/private/profile-settings-form";
import { SignOutButton } from "@/components/private/sign-out-button";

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
        eyebrow="Compte client"
        title="Mon profil"
        description="Consultez et mettez à jour vos coordonnées autorisées et votre mot de passe."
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
            Pour modifier votre mot de passe, utilisez le formulaire dédié sécurisé.
          </p>
          <Link href="/reinitialiser-mot-de-passe" className="btn-secondary">
            Changer mon mot de passe
          </Link>
        </Panel>
        <Panel title="Session">
          <p className="mb-4 text-xs leading-relaxed text-muted">
            Fermez votre session sécurisée sur cet appareil.
          </p>
          <SignOutButton />
        </Panel>
      </div>
    </div>
  );
}
