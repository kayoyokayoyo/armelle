import Image from "next/image";
import Link from "next/link";
import { ExternalLink, KeyRound, Mail, MapPin, ShieldCheck } from "lucide-react";
import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { MEDIA_ASSETS, SITE_IDENTITY } from "@/content/site";
import { PageHeader, Panel } from "@/components/private/ui";
import { ProfileSettingsForm } from "@/components/private/profile-settings-form";
import { SignOutButton } from "@/components/private/sign-out-button";

export const metadata = { title: "Mon profil" };

export default async function LawyerSettingsPage() {
  const session = await requireLawyer();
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
    <div className="space-y-5 sm:space-y-6">
      <PageHeader eyebrow="Compte" title="Mon profil" />

      {/* Carte d'identité avocat avec photo */}
      <section className="overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-white p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-5 sm:text-left">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-action-200 bg-surface shadow-sm sm:h-24 sm:w-24">
            <Image
              src={MEDIA_ASSETS.kmaPortrait}
              alt={session.fullName}
              fill
              priority
              sizes="(max-width: 639px) 80px, 96px"
              className="object-cover object-top"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="font-display text-lg font-bold text-foreground sm:text-xl">
                {session.fullName}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-action-200 bg-action-100 px-2.5 py-0.5 text-[11px] font-semibold text-action-600">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Avocat
              </span>
            </div>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted sm:justify-start">
              <Mail className="h-3.5 w-3.5 shrink-0 text-muted-soft" aria-hidden="true" />
              <span className="truncate">{session.email}</span>
            </p>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-soft sm:justify-start">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {SITE_IDENTITY.barAssociation} · {SITE_IDENTITY.locationLabel}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Formulaire de profil */}
      <ProfileSettingsForm
        fullName={session.fullName}
        email={session.email}
        phone={profile.phone}
        timezone={profile.timezone}
      />

      {/* Sécurité & Déconnexion — pleinement visible sur mobile */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
        <Panel title="Sécurité du compte">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/reinitialiser-mot-de-passe"
              className="btn-secondary w-full justify-center sm:w-auto"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>Changer mon mot de passe</span>
            </Link>
            <Link
              href="/"
              className="btn-secondary w-full justify-center sm:hidden"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Voir le site public</span>
            </Link>
          </div>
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
