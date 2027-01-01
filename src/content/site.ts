import type {
  ApproachStep,
  ConfirmableField,
  SiteNavigationItem,
  ValueItem,
} from "@/types/content";
import heroArchitecture from "../../public/images/hero-architecture.jpg";
import kmaPortrait from "../../public/images/kma-portrait.jpg";
import cabinetInterior from "../../public/images/cabinet-interior.jpg";
import architectureDetail from "../../public/images/architecture-detail.jpg";
import editorialDesk from "../../public/images/editorial-desk.jpg";
import domainPenal from "../../public/images/domain-penal.jpg";
import domainCivil from "../../public/images/domain-civil.jpg";
import domainTravail from "../../public/images/domain-travail.jpg";
import domainMinier from "../../public/images/domain-minier.jpg";
import domainAffaires from "../../public/images/domain-affaires.jpg";
import domainFamille from "../../public/images/domain-famille.jpg";
import domainMedical from "../../public/images/domain-medical.jpg";

export const SITE_IDENTITY = {
  name: "KMA Légal",
  displayName: "KMA LÉGAL",
  professionalTitle: "Conseil • Assistance • Défense",
  shortName: "KMA Légal",
  nature: "Avocat au Barreau du Lualaba",
  leadLawyer: "KMA Légal",
  barAssociation: "Barreau du Lualaba",
  locationLabel: "Kolwezi, Lualaba — RDC",
  city: "Kolwezi",
  province: "Lualaba",
  country: "République démocratique du Congo",
  email: "kabilaarmel@gmail.com",
  slogan: "Justice. Droit. Confiance.",
  tagline: "Conseil • Assistance • Défense",
  shortDescription:
    "KMA Légal — Barreau du Lualaba, établi à Kolwezi en République démocratique du Congo. Conseil, assistance et défense avec rigueur, écoute et confidentialité.",
  heroIntro:
    "Un accompagnement professionnel et confidentiel pour comprendre votre situation et défendre vos droits.",
  locale: "fr_FR",
  language: "fr",
  clientPortalUrl: process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL?.trim() || "/connexion",
  /**
   * Téléphone et WhatsApp : ne jamais renseigner de faux numéro.
   * Configurer via les variables d'environnement NEXT_PUBLIC_PHONE_NUMBER /
   * NEXT_PUBLIC_WHATSAPP_NUMBER ou mettre à jour ci-après après validation.
   */
  phoneNumber: process.env.NEXT_PUBLIC_PHONE_NUMBER?.trim() || null,
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || null,
} as const;

/**
 * Coordonnées et mentions institutionnelles.
 * Les éléments confirmés par les références officielles sont marqués `confirmed: true`.
 * Les éléments non confirmés restent explicitement signalés comme à compléter.
 */
export const INSTITUTIONAL_DETAILS: Record<string, ConfirmableField> = {
  barAssociation: {
    value: "Barreau du Lualaba",
    confirmed: true,
    placeholderLabel: "Barreau d'inscription à confirmer",
  },
  location: {
    value: "Kolwezi, Lualaba — RDC",
    confirmed: true,
    placeholderLabel: "Localisation à confirmer",
  },
  email: {
    value: "kabilaarmel@gmail.com",
    confirmed: true,
    placeholderLabel: "Adresse email professionnelle à confirmer",
  },
  address: {
    value: null,
    confirmed: false,
    placeholderLabel: "Adresse physique précise (rue / immeuble) à confirmer",
  },
  phone: {
    value: SITE_IDENTITY.phoneNumber,
    confirmed: Boolean(SITE_IDENTITY.phoneNumber),
    placeholderLabel: "Numéro de téléphone professionnel à confirmer",
  },
  whatsapp: {
    value: SITE_IDENTITY.whatsappNumber,
    confirmed: Boolean(SITE_IDENTITY.whatsappNumber),
    placeholderLabel: "Numéro WhatsApp professionnel à confirmer",
  },
  hours: {
    value: null,
    confirmed: false,
    placeholderLabel: "Horaires de réception à confirmer",
  },
  registrationNumber: {
    value: null,
    confirmed: false,
    placeholderLabel: "Numéro d'inscription au tableau de l'Ordre à confirmer",
  },
};

export const PRIMARY_NAV: SiteNavigationItem[] = [
  { label: "Accueil", href: "/" },
  { label: "À propos", href: "/cabinet" },
  { label: "Domaines", href: "/expertises" },
  { label: "Contact", href: "/contact" },
];

export const FOOTER_LEGAL_NAV: SiteNavigationItem[] = [
  { label: "Mentions légales", href: "/mentions-legales" },
  { label: "Politique de confidentialité", href: "/politique-de-confidentialite" },
  { label: "Conditions d'utilisation", href: "/conditions-utilisation" },
  { label: "Accessibilité", href: "/accessibilite" },
];

export const CORE_VALUES: ValueItem[] = [
  {
    number: "01",
    title: "Rigueur juridique",
    description:
      "Chaque demande fait l'objet d'une lecture méthodique, attentive aux faits établis et aux règles applicables en République démocratique du Congo.",
  },
  {
    number: "02",
    title: "Écoute & discernement",
    description:
      "Comprendre avant d'agir : nous accordons une attention réelle à votre situation afin d'en mesurer les enjeux humains, professionnels et juridiques.",
  },
  {
    number: "03",
    title: "Engagement constant",
    description:
      "Un accompagnement transparent et structuré, sans promesse irréaliste ni garantie de résultat, centré sur la défense loyale de vos intérêts.",
  },
  {
    number: "04",
    title: "Confidentialité absolue",
    description:
      "Le secret professionnel et la discrétion fondent chaque échange. Les informations confiées sont traitées avec la plus grande réserve.",
  },
];

export const APPROACH_STEPS: ApproachStep[] = [
  {
    number: "01",
    title: "Examen préalable de la demande",
    summary: "Une lecture attentive de votre besoin initial.",
    detail:
      "Toute demande de consultation est examinée préalablement par l'avocat afin d'en apprécier la nature, le contexte et la pertinence d'une intervention.",
  },
  {
    number: "02",
    title: "Échange et modalités d'intervention",
    summary: "Un cadre clair avant tout engagement.",
    detail:
      "Les modalités de consultation (en présentiel, par téléphone ou par WhatsApp selon accord) ainsi que les honoraires sont communiqués après examen de la demande.",
  },
  {
    number: "03",
    title: "Analyse de la situation",
    summary: "Une étude rigoureuse du contexte juridique.",
    detail:
      "Les faits et éléments pertinents sont analysés avec méthode afin d'identifier les options envisageables et les points de vigilance applicables.",
  },
  {
    number: "04",
    title: "Accompagnement et suivi",
    summary: "Une défense attentive et transparente.",
    detail:
      "Une fois la mission convenue, l'avocat assure un suivi régulier des démarches et tient son client informé de l'évolution de son dossier.",
  },
];

export const PUBLIC_AUDIENCES = [
  "Particuliers",
  "Travailleurs & employeurs",
  "Entrepreneurs & entreprises",
  "Opérateurs & partenaires du secteur minier",
] as const;

export const MEDIA_ASSETS = {
  heroArchitecture,
  kmaPortrait,
  cabinetInterior,
  architectureDetail,
  editorialDesk,
  domainPenal,
  domainCivil,
  domainTravail,
  domainMinier,
  domainAffaires,
  domainFamille,
  domainMedical,
} as const;
