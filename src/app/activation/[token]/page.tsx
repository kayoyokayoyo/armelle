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
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-border-subtle bg-white p-7 shadow-[var(--shadow-sm)] sm:p-8">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-action-500">
          KMA Légal
        </p>
        <h1 className="mt-1.5 mb-6 text-center font-display text-2xl font-bold text-foreground">
          Activation de votre accès
        </h1>

        <ActivationForm token={token} email={invitedEmail} />

        <div className="mt-6 border-t border-border-subtle pt-4 text-center">
          <Link
            href="/connexion"
            className="text-xs font-medium text-muted transition-colors hover:text-action-500"
          >
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}
