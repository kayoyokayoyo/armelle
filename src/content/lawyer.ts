import type { ConfirmableField } from "@/types/content";

/**
 * Profil officiel de Me KABILA MUTEKE ARMEL.
 * Seules les informations confirmées (nom, profession, barreau du Lualaba,
 * localisation Kolwezi / Lualaba / RDC et email) sont marquées `confirmed: true`.
 * Aucun diplôme, parcours, distinction ou numéro de téléphone non vérifié n'est inventé.
 */
export const LAWYER_PROFILE = {
  fullName: "Me KABILA MUTEKE ARMEL",
  roleTitle: "Avocat au Barreau du Lualaba",
  location: "Kolwezi, Lualaba — RDC",
  email: "kabilaarmel@gmail.com",
  portrait: {
    /** Renseigner le chemin (ex. /images/portrait-kabila.jpg) une fois le portrait officiel validé */
    src: null as string | null,
    alt: "Portrait officiel de Me KABILA MUTEKE ARMEL — à fournir",
  },
  introduction:
    "Inscrit au Barreau du Lualaba et établi à Kolwezi en République démocratique du Congo, Me KABILA MUTEKE ARMEL exerce la profession d'avocat avec rigueur, écoute et discrétion.",
  philosophy:
    "La défense de vos droits exige une maîtrise attentive du contexte factuel, une analyse juridique claire et un accompagnement loyal. Chaque situation soumise à l'avocat est étudiée de manière individuelle avant toute orientation.",
  commitment:
    "Dans le respect strict de la déontologie de la profession d'avocat, chaque relation professionnelle repose sur la confidentialité des échanges, la transparence sur les modalités d'intervention et l'absence de toute promesse de résultat garanti.",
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
      placeholderLabel: "Date de prestation de serment et numéro d'ordre à confirmer",
    },
    education: {
      value: null,
      confirmed: false,
      placeholderLabel: "Diplômes et formations académiques vérifiés à compléter",
    },
    experience: {
      value: null,
      confirmed: false,
      placeholderLabel: "Parcours et expériences professionnelles à documenter",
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
      title: "Écoute & discernement",
      description:
        "Une attention réelle portée aux faits, au contexte humain ou professionnel et aux priorités de chaque interlocuteur.",
    },
    {
      title: "Clarté d'analyse",
      description:
        "Des explications structurées et accessibles permettant d'apprécier les enjeux juridiques et les options envisageables.",
    },
    {
      title: "Exigence déontologique",
      description:
        "Un attachement constant au secret professionnel, à l'indépendance et à la loyauté dans la défense des droits.",
    },
  ],
};
