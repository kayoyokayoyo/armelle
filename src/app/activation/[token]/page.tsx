import Link from "next/link";
import { ActivationForm } from "@/components/auth/activation-form";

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

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory-100 px-4 py-12">
      <div className="w-full max-w-md rounded-[4px] border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-600 text-center">
          KMA Juridique
        </p>
        <h1 className="mt-1 text-center font-display text-2xl font-bold text-navy-950">
          Activation de votre accès
        </h1>
        <p className="mt-2 mb-6 text-center text-xs text-slate-600">
          Définissez votre mot de passe personnel pour accéder à votre espace client sécurisé.
        </p>
        <ActivationForm token={token} />
        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link href="/connexion" className="text-xs font-medium text-slate-600 hover:text-navy-950">
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}
