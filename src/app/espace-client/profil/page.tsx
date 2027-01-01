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

  let profile: { phone: string | null; timezone: string } = {
    phone: null,
    timezone: session.timezone,
  };
  if (supabase) {
    const { data } = await supabase
      .from("profiles")
      .select("phone, timezone")
      .eq("id", session.userId)
      .maybeSingle();
    if (data) profile = data;
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Compte" title="Mon profil" />
      <ProfileSettingsForm
        fullName={session.fullName}
        email={session.email}
        phone={profile.phone}
        timezone={profile.timezone}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
        <Panel title="Sécurité & mot de passe">
          <Link
            href="/reinitialiser-mot-de-passe"
            className="btn-secondary w-full justify-center sm:w-auto"
          >
            Changer mon mot de passe
          </Link>
        </Panel>
        <Panel title="Session">
          <SignOutButton
            label="Se déconnecter"
            className="btn-secondary w-full justify-center border-error-border text-error hover:border-error hover:bg-error-bg hover:text-error sm:w-auto"
          />
        </Panel>
      </div>
    </div>
  );
}
