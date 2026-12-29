export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  validationRequired?: boolean;
}

export interface LegalDocument {
  title: string;
  eyebrow: string;
  intro: string;
  notice: string;
  sections: LegalSection[];
}

const VALIDATION_NOTICE =
  "Document préparatoire soumis à validation : les mentions complémentaires (adresse physique exacte, numéro d'inscription à l'Ordre, numéro de téléphone, coordonnées de l'hébergeur définitif et durées de conservation des données) doivent être confirmées par Me KABILA MUTEKE ARMEL avant mise en production officielle.";

export const LEGAL_DOCUMENTS: Record<
  "mentions-legales" | "politique-de-confidentialite" | "conditions-utilisation" | "accessibilite",
  LegalDocument
> = {
  "mentions-legales": {
    title: "Mentions légales",
    eyebrow: "Informations institutionnelles",
    intro:
      "La présente page regroupe les informations d'identification relatives au site public de Me KABILA MUTEKE ARMEL — Avocat au Barreau du Lualaba.",
    notice: VALIDATION_NOTICE,
    sections: [
      {
        id: "editeur",
        heading: "1. Éditeur du site",
        validationRequired: true,
        paragraphs: [
          "Le présent site est édité par Me KABILA MUTEKE ARMEL, Avocat inscrit au Barreau du Lualaba, établi à Kolwezi, province du Lualaba, République démocratique du Congo.",
          "Adresse électronique de référence : kabilaarmel@gmail.com.",
          "À compléter avant publication définitive : adresse physique précise du cabinet, numéro de téléphone professionnel et numéro d'inscription au tableau de l'Ordre.",
        ],
      },
      {
        id: "directeur-publication",
        heading: "2. Direction de la publication",
        paragraphs: [
          "Responsable de la publication : Me KABILA MUTEKE ARMEL (kabilaarmel@gmail.com).",
        ],
      },
      {
        id: "hebergement",
        heading: "3. Hébergement",
        validationRequired: true,
        paragraphs: [
          "Les informations relatives au prestataire d'hébergement (dénomination sociale, adresse et contact) devront être renseignées conformément à l'infrastructure retenue lors du déploiement définitif.",
        ],
      },
      {
        id: "propriete-intellectuelle",
        heading: "4. Propriété intellectuelle",
        paragraphs: [
          "L'architecture générale, les textes, éléments graphiques et compositions visuelles présentés sur ce site sont la propriété de Me KABILA MUTEKE ARMEL ou font l'objet d'une autorisation d'utilisation.",
          "Toute reproduction, représentation ou adaptation, totale ou partielle, sans autorisation écrite préalable, est interdite.",
        ],
      },
      {
        id: "avertissement",
        heading: "5. Nature des informations publiées",
        paragraphs: [
          "Les contenus disponibles sur ce site ont une vocation exclusivement informative et institutionnelle. Ils ne constituent en aucun cas un conseil juridique personnalisé ni une offre contractuelle.",
        ],
      },
    ],
  },
  "politique-de-confidentialite": {
    title: "Politique de confidentialité",
    eyebrow: "Protection des données personnelles",
    intro:
      "Me KABILA MUTEKE ARMEL attache une importance particulière à la confidentialité des échanges et à la protection des données transmises via le site public.",
    notice: VALIDATION_NOTICE,
    sections: [
      {
        id: "responsable-traitement",
        heading: "1. Responsable du traitement",
        paragraphs: [
          "Le responsable du traitement des données collectées via ce site est Me KABILA MUTEKE ARMEL — Avocat au Barreau du Lualaba (Kolwezi, Lualaba — RDC).",
          "Contact : kabilaarmel@gmail.com.",
        ],
      },
      {
        id: "donnees-collectees",
        heading: "2. Données collectées et finalités",
        paragraphs: [
          "Dans le cadre des formulaires de contact et de demande de consultation, seules les informations nécessaires à l'examen préalable de votre demande sont recueillies : nom complet, adresse email, numéro de téléphone (facultatif sur le formulaire de contact), domaine concerné, nature et description synthétique de la demande, ainsi que le moyen de contact souhaité.",
          "Ces données sont exclusivement destinées à examiner votre demande et à vous répondre. Elles ne sont ni revendues ni cédées à des fins commerciales.",
        ],
      },
      {
        id: "documents-sensibles",
        heading: "3. Précaution relative aux informations sensibles",
        paragraphs: [
          "Les formulaires publics ne sont pas conçus pour recevoir des pièces confidentielles ou des dossiers complets. Il est recommandé de limiter votre message initial à une présentation synthétique de votre besoin.",
        ],
      },
      {
        id: "conservation",
        heading: "4. Durée de conservation",
        validationRequired: true,
        paragraphs: [
          "Les durées précises de conservation et d'archivage devront être arrêtées conformément au cadre légal et déontologique applicable en République démocratique du Congo.",
        ],
      },
      {
        id: "droits",
        heading: "5. Vos droits",
        validationRequired: true,
        paragraphs: [
          "Sous réserve de la réglementation applicable, vous pouvez demander l'accès, la rectification ou la suppression des données vous concernant en écrivant à kabilaarmel@gmail.com.",
          "Les modalités détaillées d'exercice de ces droits devront être validées avant mise en ligne définitive.",
        ],
      },
      {
        id: "cookies",
        heading: "6. Cookies et traceurs",
        paragraphs: [
          "Ce site public ne déploie aucun traceur publicitaire tiers. Le formulaire de demande de consultation conserve uniquement un brouillon local temporaire dans votre navigateur (sessionStorage) afin de faciliter la saisie entre les étapes.",
        ],
      },
    ],
  },
  "conditions-utilisation": {
    title: "Conditions d'utilisation",
    eyebrow: "Cadre d'accès au site",
    intro:
      "L'accès et la navigation sur le site public de Me KABILA MUTEKE ARMEL impliquent la prise de connaissance des présentes conditions d'utilisation.",
    notice: VALIDATION_NOTICE,
    sections: [
      {
        id: "objet",
        heading: "1. Objet du site",
        paragraphs: [
          "Le site présente l'activité professionnelle de Me KABILA MUTEKE ARMEL, Avocat au Barreau du Lualaba à Kolwezi (RDC), ainsi que les modalités de prise de contact et de demande de consultation.",
        ],
      },
      {
        id: "absence-relation",
        heading: "2. Absence de confirmation automatique et de relation avocat-client",
        paragraphs: [
          "La consultation du site ou l'envoi d'une demande via les formulaires disponibles ne constitue ni une confirmation automatique de rendez-vous ni la création d'une relation avocat-client. Chaque demande fait l'objet d'un examen préalable par l'avocat.",
          "Les honoraires et modalités d'intervention sont communiqués uniquement après examen de la demande.",
        ],
      },
      {
        id: "evolution",
        heading: "3. Évolution des contenus",
        paragraphs: [
          "Les informations publiées peuvent évoluer, être actualisées ou retirées à tout moment sans préavis.",
        ],
      },
      {
        id: "droit-applicable",
        heading: "4. Droit applicable",
        validationRequired: true,
        paragraphs: [
          "Le site relève de l'activité exercée à Kolwezi, province du Lualaba, en République démocratique du Congo. La formulation juridique définitive de la clause de droit applicable et de juridiction reste soumise à la validation de Me KABILA MUTEKE ARMEL.",
        ],
      },
    ],
  },
  accessibilite: {
    title: "Déclaration d'accessibilité",
    eyebrow: "Exigence d'usage universel",
    intro:
      "Ce site public s'efforce d'offrir une navigation lisible, cohérente et accessible sur ordinateur, tablette et téléphone mobile.",
    notice: VALIDATION_NOTICE,
    sections: [
      {
        id: "engagement",
        heading: "1. Mesures mises en œuvre",
        paragraphs: [
          "Une structure HTML sémantique, une hiérarchie claire des titres et des états de focus visibles facilitent la navigation au clavier.",
          "Les contrastes entre les fonds clairs et les textes foncés ont été soignés pour préserver la lisibilité.",
          "Les animations respectent la préférence système de réduction des mouvements (prefers-reduced-motion).",
        ],
      },
      {
        id: "signalement",
        heading: "2. Signalement d'une difficulté",
        paragraphs: [
          "Si vous rencontrez une difficulté d'accès à un contenu ou à une fonctionnalité, vous pouvez la signaler à l'adresse kabilaarmel@gmail.com.",
        ],
      },
    ],
  },
};
