import crypto from "node:crypto";
import Link from "next/link";
import { ActivationForm } from "@/components/auth/activation-form";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Activation de compte client",
  robots: { index: false, follow: false },
};

export default async function ActivationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  let invitedEmail: string | null = null;
  const admin = createSupabaseAdminClient();
  if (admin && token) {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const { data: inv } = await admin
      .from("client_invitations")
      .select("email, status")
      .eq("token_hash", tokenHash)
      .maybeSingle();
    if (inv?.email) {
      invitedEmail = inv.email;
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory-100 px-4 py-12">
      <div className="w-full max-w-md rounded border border-stone-200 bg-ivory-50 p-7 shadow-[0_12px_32px_rgba(15,31,51,0.06)] sm:p-8">
        <p className="text-center text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-600">
          KMA Juridique
        </p>
        <h1 className="mt-1.5 text-center font-display text-2xl font-bold text-navy-950">
          Activation de votre accès
        </h1>
        <p className="mt-2 mb-6 text-center text-xs leading-relaxed text-stone-600">
          Définissez votre mot de passe personnel pour accéder à votre espace
          client sécurisé.
        </p>

        <ActivationForm token={token} email={invitedEmail} />

        <div className="mt-6 border-t border-stone-200 pt-4 text-center">
          <Link
            href="/connexion"
            className="text-xs font-medium text-stone-600 transition-colors hover:text-navy-950"
          >
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}
