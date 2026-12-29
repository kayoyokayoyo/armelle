import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHero } from "@/components/ui/page-hero";
import { INSTITUTIONAL_DETAILS, SITE_IDENTITY } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact",
  description: `Contacter ${SITE_IDENTITY.leadLawyer}, Avocat au ${SITE_IDENTITY.barAssociation}, établi à ${SITE_IDENTITY.locationLabel}.`,
  path: "/contact",
});

export default function ContactPage() {
  const confirmedPhone = INSTITUTIONAL_DETAILS.phone.confirmed
    ? INSTITUTIONAL_DETAILS.phone.value
    : null;
  const confirmedWhatsapp = INSTITUTIONAL_DETAILS.whatsapp.confirmed
    ? INSTITUTIONAL_DETAILS.whatsapp.value
    : null;
  const confirmedAddress = INSTITUTIONAL_DETAILS.address.confirmed
    ? INSTITUTIONAL_DETAILS.address.value
    : null;
  const confirmedHours = INSTITUTIONAL_DETAILS.hours.confirmed
    ? INSTITUTIONAL_DETAILS.hours.value
    : null;

  return (
    <>
      <PageHero
        eyebrow="Prise de contact"
        title="Contacter l'avocat"
        description={`Adressez un message synthétique à ${SITE_IDENTITY.leadLawyer} (${SITE_IDENTITY.barAssociation}) — ${SITE_IDENTITY.locationLabel}.`}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Contact" },
        ]}
      />

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Coordonnées */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="eyebrow mb-4 text-gold-600">
                  Coordonnées de référence
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-[#f8fafc] p-5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gold-600">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Avocat & Barreau
                      </p>
                      <p className="mt-1 text-sm font-bold text-navy-950">
                        {SITE_IDENTITY.leadLawyer}
                      </p>
                      <p className="text-xs text-slate-600">
                        {SITE_IDENTITY.barAssociation}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-[#f8fafc] p-5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gold-600">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Localisation
                      </p>
                      <p className="mt-1 text-sm font-bold text-navy-950">
                        {SITE_IDENTITY.locationLabel}
                      </p>
                      <p className="text-xs text-slate-600">
                        {SITE_IDENTITY.city}, province du {SITE_IDENTITY.province},{" "}
                        {SITE_IDENTITY.country}
                      </p>
                      {confirmedAddress && (
                        <p className="mt-1 text-xs font-medium text-slate-700">
                          {confirmedAddress}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-[#f8fafc] p-5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gold-600">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Adresse électronique
                      </p>
                      <a
                        href={`mailto:${SITE_IDENTITY.email}`}
                        className="mt-1 block break-all text-sm font-bold text-gold-600 hover:underline"
                      >
                        {SITE_IDENTITY.email}
                      </a>
                    </div>
                  </div>

                  {confirmedPhone && (
                    <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-[#f8fafc] p-5">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gold-600">
                        <Phone className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Téléphone
                        </p>
                        <a
                          href={`tel:${confirmedPhone}`}
                          className="mt-1 block text-sm font-bold text-navy-950 hover:text-gold-600"
                        >
                          {confirmedPhone}
                        </a>
                      </div>
                    </div>
                  )}

                  {confirmedWhatsapp && (
                    <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-[#f8fafc] p-5">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gold-600">
                        <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          WhatsApp
                        </p>
                        <a
                          href={`https://wa.me/${confirmedWhatsapp.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-gold-600 hover:underline"
                        >
                          Échanger sur WhatsApp
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  )}

                  {confirmedHours && (
                    <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-[#f8fafc] p-5">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-gold-600">
                        <Clock className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Horaires
                        </p>
                        <p className="mt-1 text-sm font-medium text-navy-950">
                          {confirmedHours}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-navy-950 p-6 text-white">
                <p className="eyebrow text-gold-300">Demande de consultation</p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Vous souhaitez exposer votre besoin juridique afin qu&apos;il
                  soit examiné préalablement par l&apos;avocat ?
                </p>
                <Link
                  href="/consultation"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gold-400"
                >
                  <span>Demander une consultation</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Formulaire */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_16px_44px_rgba(15,31,51,0.07)] sm:p-10">
                <p className="eyebrow text-gold-600">Formulaire de contact</p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-navy-950">
                  Écrire à {SITE_IDENTITY.leadLawyer}
                </h2>
                <p className="mt-2 mb-8 text-sm text-slate-600">
                  Les champs marqués d&apos;un astérisque (*) sont obligatoires.
                </p>
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
