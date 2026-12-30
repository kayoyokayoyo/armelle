import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { getAllExpertises } from "@/content/expertises";
import { INSTITUTIONAL_DETAILS, SITE_IDENTITY } from "@/content/site";

export function SiteFooter() {
  const expertises = getAllExpertises();
  const currentYear = new Date().getFullYear();

  const confirmedPhone = INSTITUTIONAL_DETAILS.phone.confirmed
    ? INSTITUTIONAL_DETAILS.phone.value
    : null;
  const confirmedAddress = INSTITUTIONAL_DETAILS.address.confirmed
    ? INSTITUTIONAL_DETAILS.address.value
    : null;

  return (
    <footer className="border-t border-white/10 bg-[#0E1E38] text-white">
      <div className="mx-auto max-w-[1180px] px-5 pt-14 pb-9 md:px-8 lg:px-6 lg:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Identité — Pleine largeur sur mobile, 4 col sur desktop */}
          <div className="lg:col-span-4 lg:pr-8">
            <Link
              href="/"
              aria-label={`Retour à l'accueil — ${SITE_IDENTITY.name}`}
              className="inline-flex min-h-[44px] items-center rounded-lg focus-visible:outline-[#C5A467]"
            >
              <BrandMark variant="light" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
              {SITE_IDENTITY.barAssociation} — {SITE_IDENTITY.locationLabel}.
              Un accompagnement juridique fondé sur la rigueur, l&apos;écoute et la
              confidentialité.
            </p>
            <div className="mt-5">
              <Link
                href="/consultation"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#E3CFA3] transition-colors hover:text-white"
              >
                <span>Demander une consultation</span>
                <ArrowRight className="h-4 w-4 text-[#C5A467]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Navigation & Domaines côte à côte sur mobile (2 colonnes propres) */}
          <div className="grid grid-cols-2 gap-8 border-t border-white/10 pt-8 lg:col-span-5 lg:border-t-0 lg:pt-0">
            <div>
              <h2 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white/45">
                Navigation
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { label: "Accueil", href: "/" },
                  { label: "À propos", href: "/cabinet" },
                  { label: "Domaines", href: "/expertises" },
                  { label: "Suivi", href: "/suivi" },
                  { label: "Contact", href: "/contact" },
                  { label: "Espace client", href: SITE_IDENTITY.clientPortalUrl || "/connexion" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center text-white/78 transition-colors hover:text-[#E3CFA3]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white/45">
                Domaines
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {expertises.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/expertises/${item.slug}`}
                      className="inline-flex items-center text-white/78 transition-colors hover:text-[#E3CFA3]"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Coordonnées — Bloc propre sur mobile */}
          <div className="border-t border-white/10 pt-8 lg:col-span-3 lg:border-t-0 lg:pt-0">
            <h2 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-white/45">
              Coordonnées
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-white/78">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A467]" aria-hidden="true" />
                <span>
                  {confirmedAddress
                    ? `${confirmedAddress}, ${SITE_IDENTITY.locationLabel}`
                    : SITE_IDENTITY.locationLabel}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C5A467]" aria-hidden="true" />
                <a
                  href={`mailto:${SITE_IDENTITY.email}`}
                  className="break-all transition-colors hover:text-[#E3CFA3]"
                >
                  {SITE_IDENTITY.email}
                </a>
              </li>
              {confirmedPhone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#C5A467]" aria-hidden="true" />
                  <a
                    href={`tel:${confirmedPhone}`}
                    className="transition-colors hover:text-[#E3CFA3]"
                  >
                    {confirmedPhone}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Barre légale inférieure organisée sur mobile & desktop */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p className="text-center md:text-left">
            © {currentYear} {SITE_IDENTITY.displayName}. Tous droits réservés.
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-end">
            <li>
              <Link href="/mentions-legales" className="transition-colors hover:text-white/90">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link href="/politique-de-confidentialite" className="transition-colors hover:text-white/90">
                Confidentialité
              </Link>
            </li>
            <li>
              <Link href="/conditions-utilisation" className="transition-colors hover:text-white/90">
                Conditions
              </Link>
            </li>
            <li>
              <Link href="/accessibilite" className="transition-colors hover:text-white/90">
                Accessibilité
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
