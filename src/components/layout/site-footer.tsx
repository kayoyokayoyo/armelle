import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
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
    <footer className="border-t border-white/10 bg-navy-950 text-white">
      <div className="mx-auto max-w-[1140px] px-6 pt-16 pb-10 md:px-8 lg:px-6 lg:pt-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Identité */}
          <div className="lg:col-span-4 lg:pr-6">
            <Link
              href="/"
              aria-label={`Retour à l'accueil — ${SITE_IDENTITY.name}`}
              className="inline-flex min-h-[44px] items-center rounded-md focus-visible:outline-action-400"
            >
              <BrandMark variant="light" />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-white/65">
              {SITE_IDENTITY.barAssociation} — {SITE_IDENTITY.locationLabel}.
              Un accompagnement juridique fondé sur la rigueur, l&apos;écoute et la
              confidentialité.
            </p>
          </div>

          {/* 3 colonnes structurées et aérées */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 border-t border-white/10 pt-10 sm:grid-cols-3 lg:col-span-8 lg:border-t-0 lg:pt-0">
            <div>
              <h2 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white/45">
                Navigation
              </h2>
              <ul className="mt-5 space-y-3 text-sm">
                {[
                  { label: "Accueil", href: "/" },
                  { label: "À propos", href: "/cabinet" },
                  { label: "Domaines", href: "/expertises" },
                  { label: "Actualités", href: "/actualites" },
                  { label: "Suivi", href: "/suivi" },
                  { label: "Contact", href: "/contact" },
                  { label: "Espace client", href: SITE_IDENTITY.clientPortalUrl || "/connexion" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-white/75 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white/45">
                Domaines
              </h2>
              <ul className="mt-5 space-y-3 text-sm">
                {expertises.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/expertises/${item.slug}`}
                      className="text-white/75 transition-colors hover:text-white"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 border-t border-white/10 pt-8 sm:col-span-1 sm:border-t-0 sm:pt-0">
              <h2 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white/45">
                Contact
              </h2>
              <ul className="mt-5 space-y-3.5 text-sm text-white/75">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-action-400" aria-hidden="true" />
                  <span className="leading-snug">
                    {confirmedAddress
                      ? `${confirmedAddress}, ${SITE_IDENTITY.locationLabel}`
                      : SITE_IDENTITY.locationLabel}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-action-400" aria-hidden="true" />
                  <a
                    href={`mailto:${SITE_IDENTITY.email}`}
                    className="break-all transition-colors hover:text-white"
                  >
                    {SITE_IDENTITY.email}
                  </a>
                </li>
                {confirmedPhone && (
                  <li className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-action-400" aria-hidden="true" />
                    <a
                      href={`tel:${confirmedPhone}`}
                      className="transition-colors hover:text-white"
                    >
                      {confirmedPhone}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-7 text-xs text-white/45 md:flex-row md:items-center md:justify-between">
          <p className="text-center md:text-left">
            © {currentYear} {SITE_IDENTITY.displayName}. Tous droits réservés.
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 md:justify-end">
            <li>
              <Link href="/mentions-legales" className="transition-colors hover:text-white/85">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link href="/politique-de-confidentialite" className="transition-colors hover:text-white/85">
                Confidentialité
              </Link>
            </li>
            <li>
              <Link href="/conditions-utilisation" className="transition-colors hover:text-white/85">
                Conditions
              </Link>
            </li>
            <li>
              <Link href="/accessibilite" className="transition-colors hover:text-white/85">
                Accessibilité
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
