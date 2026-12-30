import Link from "next/link";
import { ArrowRight, Clock, Lock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { INSTITUTIONAL_DETAILS, SITE_IDENTITY } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact",
  description: `Contacter ${SITE_IDENTITY.name} (${SITE_IDENTITY.barAssociation}) — ${SITE_IDENTITY.locationLabel}.`,
  path: "/contact",
});

export default function ContactPage() {
  const confirmedPhone = INSTITUTIONAL_DETAILS.phone.confirmed
    ? INSTITUTIONAL_DETAILS.phone.value
    : null;
  const confirmedAddress = INSTITUTIONAL_DETAILS.address.confirmed
    ? INSTITUTIONAL_DETAILS.address.value
    : null;
  const confirmedHours = INSTITUTIONAL_DETAILS.hours.confirmed
    ? INSTITUTIONAL_DETAILS.hours.value
    : null;

  return (
    <div className="bg-[#F4F7FA] pt-[76px]">
      <section className="relative overflow-hidden bg-[#122126] py-14 text-white md:py-20">
        <div
          className="pointer-events-none absolute inset-0 bg-legal-grid opacity-40"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1180px] px-5 md:px-8 lg:px-6">
          <p className="eyebrow text-[#A9C7E6]">Contact</p>
          <h1 className="font-display mt-2.5 text-[2.15rem] leading-[1.12] font-bold text-white md:text-[2.8rem]">
            Contactez-nous
          </h1>
          <div className="gold-rule mt-4" aria-hidden="true" />
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
            Adressez votre message en toute confidentialité. Pour une étude approfondie
            de votre situation, privilégiez la demande de consultation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-5 py-12 md:px-8 md:py-16 lg:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <aside className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#E4EAF1] bg-white shadow-[0_6px_24px_rgba(18,33,38,0.04)]">
              <div className="border-b border-[#E4EAF1] px-6 py-5 sm:px-7">
                <p className="eyebrow text-[#245488]">Coordonnées</p>
                <h2 className="font-display mt-1 text-xl font-bold text-[#122126]">
                  {SITE_IDENTITY.name}
                </h2>
              </div>

              <div className="divide-y divide-[#E4EAF1]">
                <div className="flex items-start gap-4 px-6 py-5 sm:px-7">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F7FA] text-[#2E68A6]">
                    <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4A5A6B]">
                      Barreau
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#122126]">
                      {SITE_IDENTITY.barAssociation}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 px-6 py-5 sm:px-7">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F7FA] text-[#2E68A6]">
                    <MapPin className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4A5A6B]">
                      Localisation
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#122126]">
                      {confirmedAddress
                        ? `${confirmedAddress}, ${SITE_IDENTITY.locationLabel}`
                        : SITE_IDENTITY.locationLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 px-6 py-5 sm:px-7">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F7FA] text-[#2E68A6]">
                    <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4A5A6B]">
                      E-mail officiel
                    </p>
                    <a
                      href={`mailto:${SITE_IDENTITY.email}`}
                      className="mt-1 block break-all text-sm font-semibold text-[#122126] transition-colors hover:text-[#2E68A6]"
                    >
                      {SITE_IDENTITY.email}
                    </a>
                  </div>
                </div>

                {confirmedPhone && (
                  <div className="flex items-start gap-4 px-6 py-5 sm:px-7">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F7FA] text-[#2E68A6]">
                      <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4A5A6B]">
                        Téléphone
                      </p>
                      <a
                        href={`tel:${confirmedPhone}`}
                        className="mt-1 inline-flex items-center text-sm font-semibold text-[#122126] transition-colors hover:text-[#2E68A6]"
                      >
                        {confirmedPhone}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-4 px-6 py-5 sm:px-7">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F7FA] text-[#2E68A6]">
                    <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4A5A6B]">
                      Accueil & échanges
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#122126]">
                      {confirmedHours || "Sur accord préalable"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#122126] p-6 text-white sm:p-7">
              <p className="eyebrow text-[#A9C7E6]">Orientation</p>
              <h3 className="font-display mt-2 text-xl font-bold text-white">
                Besoin d&apos;une consultation ?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Décrivez votre dossier étape par étape afin d&apos;obtenir un numéro de
                suivi et un examen préalable confidentiel.
              </p>
              <Link href="/consultation" className="btn-primary mt-5 w-full">
                <span>Demander une consultation</span>
                <ArrowRight className="h-4 w-4 text-[#A9C7E6]" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          <div className="lg:col-span-7">
            <section className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-[0_6px_24px_rgba(18,33,38,0.04)] sm:p-8 lg:p-10">
              <div className="border-b border-[#E4EAF1] pb-6">
                <p className="eyebrow text-[#245488]">Formulaire</p>
                <h2 className="font-display mt-1.5 text-2xl font-bold text-[#122126]">
                  Envoyer un message
                </h2>
                <p className="mt-1.5 text-sm text-[#4A5A6B]">
                  Les champs marqués d&apos;un astérisque (*) sont obligatoires.
                </p>
              </div>

              <div className="mt-7">
                <ContactForm />
              </div>

              <div className="mt-7 flex items-center gap-2 border-t border-[#E4EAF1] pt-5 text-xs text-[#4A5A6B]">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#2E68A6]" aria-hidden="true" />
                <span>
                  Vos échanges sont traités avec discrétion et dans le respect du secret professionnel.
                </span>
              </div>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}
