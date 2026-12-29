import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { FormSkeleton } from "@/components/ui/loading";

export const metadata = {
  title: "Connexion — Espace privé",
  robots: { index: false, follow: false },
};

export default function ConnexionPage() {
  return (
    <AuthShell
      eyebrow="Accès sécurisé"
      title="Connexion"
      description="Identifiez-vous pour accéder à votre espace Client ou Avocat."
      footer={
        <p className="text-center text-xs leading-relaxed text-slate-500">
          L&apos;accès est réservé à l&apos;avocat et aux clients disposant
          d&apos;une invitation personnelle.
        </p>
      }
    >
      <Suspense fallback={<FormSkeleton fields={2} className="border-0 p-0" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
