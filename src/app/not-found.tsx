import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[78vh] items-center bg-[#f4f7fa] pt-28 pb-20">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <p className="eyebrow text-gold-600">Erreur 404</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold leading-[1.08] text-navy-950">
            Page introuvable.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            La page que vous recherchez n&apos;existe pas, a été déplacée ou
            n&apos;est pas encore publiée. Vous pouvez revenir à l&apos;accueil
            ou contacter l&apos;avocat directement.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-950 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Retour à l&apos;accueil</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-navy-950 transition-colors hover:border-gold-500 hover:text-gold-600"
            >
              <span>Contacter l&apos;avocat</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
