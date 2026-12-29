import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { getAllExpertises } from "@/content/expertises";
import {
  FOOTER_LEGAL_NAV,
  INSTITUTIONAL_DETAILS,
  PRIMARY_NAV,
  SITE_IDENTITY,
} from "@/content/site";

export function SiteFooter() {
  const expertises = getAllExpertises();
  const currentYear = new Date().getFullYear();

  const confirmedPhone = INSTITUTIONAL_DETAILS.phone.confirmed
    ? INSTITUTIONAL_DETAILS.phone.value
    : null;
  const confirmedWhatsapp = INSTITUTIONAL_DETAILS.whatsapp.confirmed
    ? INSTITUTIONAL_DETAILS.whatsapp.value
    : null;
  const confirmedAddress = INSTITUTIONAL_DETAILS.address.confirmed
    ? INSTITUTIONAL_DETAILS.address.value
    : null;

  return (
    <footer className="relative overflow-hidden bg-navy-950 text-slate-200">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/50 to-transparent"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-12 sm:px-8 lg:px-12 lg:pt-20">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Identité */}
          <div className="sm:col-span-2 lg:col-span-4 lg:pr-6">
            <Link
              href="/"
              aria-label={`Retour à l'accueil — ${SITE_IDENTITY.name}`}
              className="inline-block"
            >
              <BrandMark variant="light" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-300">
              {SITE_IDENTITY.slogan}
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-gold-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{SITE_IDENTITY.barAssociation}</span>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              Navigation
            </h2>
            <ul className="mt-5 space-y-2.5 text-sm">
              {PRIMARY_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-slate-300 transition-colors hover:text-white"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
              {SITE_IDENTITY.clientPortalUrl && (
                <li>
                  <a
                    href={SITE_IDENTITY.clientPortalUrl}
                    className="inline-flex items-center gap-1.5 text-slate-300 transition-colors hover:text-white"
                  >
                    <span>Espace client</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Domaines */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              Domaines
            </h2>
            <ul className="mt-5 space-y-2.5 text-sm">
              {expertises.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/expertises/${item.slug}`}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="sm:col-span-2 lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              Contact
            </h2>
            <div className="mt-5 space-y-3 text-sm text-slate-300">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <span>
                  {SITE_IDENTITY.locationLabel}
                  {confirmedAddress && (
                    <span className="mt-0.5 block text-xs text-slate-400">
                      {confirmedAddress}
                    </span>
                  )}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <a
                  href={`mailto:${SITE_IDENTITY.email}`}
                  className="break-all transition-colors hover:text-white"
                >
                  {SITE_IDENTITY.email}
                </a>
              </p>
              {confirmedPhone && (
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                  <a
                    href={`tel:${confirmedPhone}`}
                    className="transition-colors hover:text-white"
                  >
                    {confirmedPhone}
                  </a>
                </p>
              )}
              {confirmedWhatsapp && (
                <p className="flex items-center gap-2.5">
                  <MessageCircle
                    className="h-4 w-4 shrink-0 text-gold-400"
                    aria-hidden="true"
                  />
                  <a
                    href={`https://wa.me/${confirmedWhatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    WhatsApp
                  </a>
                </p>
              )}

              <div className="pt-3">
                <Link
                  href="/consultation"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-gold-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gold-400"
                >
                  <span>Demander une consultation</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-white/10 pt-8 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-slate-400">
            © {currentYear} {SITE_IDENTITY.leadLawyer} — Avocat. Tous droits réservés.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
            {FOOTER_LEGAL_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
