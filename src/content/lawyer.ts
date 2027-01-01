import type { StaticImageData } from "next/image";
import { MEDIA_ASSETS } from "@/content/site";
import type { ConfirmableField } from "@/types/content";

/**
 * Présentation institutionnelle du cabinet KMA Légal.
 * Seules les informations confirmées (dénomination, barreau du Lualaba,
 * localisation Kolwezi / Lualaba / RDC et email) sont marquées `confirmed: true`.
 */
export const LAWYER_PROFILE = {
  fullName: "KMA Légal",
  roleTitle: "Cabinet d'avocats — Barreau du Lualaba",
  location: "Kolwezi, Lualaba — RDC",
  email: "kabilaarmel@gmail.com",
  portrait: {
    src: MEDIA_ASSETS.cabinetInterior as string | StaticImageData | null,
    alt: "Cabinet KMA Légal — espace d'accueil et de conseil juridique",
  },
  introduction:
    "Établi à Kolwezi en République démocratique du Congo et inscrit au Barreau du Lualaba, le cabinet KMA Légal accompagne les particuliers et les entreprises avec rigueur, écoute et discrétion.",
  philosophy:
    "Vous offrir un accompagnement professionnel pour comprendre votre situation et défendre vos droits. Chaque dossier soumis au cabinet fait l'objet d'une analyse individuelle avant toute orientation.",
  commitment:
    "Dans le respect strict de la déontologie de la profession d'avocat, chaque relation repose sur la confidentialité des échanges, la transparence sur les modalités d'intervention et l'absence de toute promesse de résultat garanti.",
  confirmableFields: {
    barRegistration: {
      value: "Barreau du Lualaba",
      confirmed: true,
      placeholderLabel: "Barreau d'inscription à confirmer",
    },
    location: {
      value: "Kolwezi, Lualaba — République démocratique du Congo",
      confirmed: true,
      placeholderLabel: "Ville et province d'exercice à confirmer",
    },
    email: {
      value: "kabilaarmel@gmail.com",
      confirmed: true,
      placeholderLabel: "Adresse électronique professionnelle à confirmer",
    },
    oathAndNumber: {
      value: null,
      confirmed: false,
      placeholderLabel: "Numéro d'inscription au tableau de l'Ordre à confirmer",
    },
    education: {
      value: null,
      confirmed: false,
      placeholderLabel: "Informations complémentaires à confirmer",
    },
    experience: {
      value: null,
      confirmed: false,
      placeholderLabel: "Parcours du cabinet à compléter",
    },
    languages: {
      value: "Français",
      confirmed: true,
      placeholderLabel: "Autres langues de travail à confirmer si applicable",
    },
    distinctions: {
      value: null,
      confirmed: false,
      placeholderLabel: "Publications ou engagements éventuels (uniquement si avérés)",
    },
  } satisfies Record<string, ConfirmableField>,
  keyPillars: [
    {
      title: "Confidentialité",
      description:
        "Ce que vous nous confiez est traité avec discrétion et dans le respect strict du secret professionnel.",
    },
    {
      title: "Écoute",
      description:
        "Nous prenons le temps de comprendre votre besoin, le contexte factuel et les enjeux de votre situation.",
    },
    {
      title: "Rigueur",
      description:
        "Chaque dossier est analysé avec méthode afin de vous exposer clairement les options envisageables.",
    },
  ],
};
