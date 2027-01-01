import { MEDIA_ASSETS } from "@/content/site";
import type { ExpertiseItem } from "@/types/content";

/**
 * Les sept domaines d'intervention figurant dans les références du projet.
 *
 * NOTE IMPORTANTE DE RIGUEUR :
 * Cette structuration éditoriale couvre les sept matières de référence
 * (Droit pénal, Droit civil, Droit du travail, Droit minier, Droit des affaires,
 * Droit de la famille, Droit médical) dans un français juridique sobre et prudent.
 * Elle ne constitue pas une déclaration de certification ni de spécialité
 * officielle : chaque périmètre reste marqué `confirmed: false` jusqu'à
 * validation expresse par KMA Légal.
 */
export const EXPERTISES: ExpertiseItem[] = [
  {
    slug: "droit-penal",
    code: "01",
    shortTitle: "Droit pénal",
    title: "Droit pénal",
    confirmed: false,
    image: {
      src: MEDIA_ASSETS.domainPenal,
      alt: "Architecture solennelle d'un palais de justice illustrant le droit pénal",
    },
    excerpt:
      "Assistance, conseil et défense devant les enjeux de responsabilité pénale, tant pour les personnes mises en cause que pour les victimes.",
    introduction:
      "Les procédures pénales engagent directement la liberté, la réputation et les droits fondamentaux des personnes concernées. Un accompagnement attentif et rigoureux permet de comprendre les étapes en cours et d'assurer une défense respectueuse des règles de procédure.",
    description:
      "L'intervention en droit pénal s'inscrit dans le strict respect des droits de la défense, de la présomption d'innocence et du secret professionnel. Qu'il s'agisse d'anticiper un risque pénal, d'être assisté lors d'une procédure ou de faire valoir les droits d'une victime, chaque dossier fait l'objet d'un examen préalable et confidentiel.",
    issues: [
      "Appréhension des faits qualifiés d'infraction et des risques encourus",
      "Respect des garanties de procédure tout au long de l'instruction et du jugement",
      "Protection de la personne mise en cause ou de la partie civile",
      "Préparation méthodique de l'argumentation et des pièces pertinentes",
    ],
    subdomains: [
      "Assistance et défense en matière pénale",
      "Infractions et responsabilité pénale",
      "Procédure pénale",
      "Défense des personnes mises en cause",
      "Accompagnement des victimes",
      "Contentieux pénal",
    ],
    situations: [
      "Convocation ou audition nécessitant une préparation juridique préalable",
      "Personne poursuivie souhaitant organiser sa défense",
      "Victime d'un fait infractionnel cherchant à faire valoir ses droits",
      "Litige présentant une dimension pénale et nécessitant une évaluation claire",
    ],
    assistance: [
      "Examen confidentiel des faits et des actes portés à votre connaissance",
      "Explication claire des droits applicables et du déroulement envisagé",
      "Préparation structurée de la défense ou de la démarche de la victime",
      "Suivi attentif du dossier selon le cadre convenu avec l'avocat",
    ],
    faqs: [
      {
        question: "Puis-je solliciter un avis avant de répondre à une convocation ?",
        answer:
          "Oui. Il est possible d'adresser une demande de consultation afin d'exposer brièvement la situation. Après examen préalable par l'avocat, les modalités d'échange et les honoraires vous sont communiqués.",
      },
      {
        question: "L'avocat garantit-il l'issue d'une procédure pénale ?",
        answer:
          "Non. En matière pénale comme dans toute matière juridique, aucun résultat ne peut être garanti. L'engagement porte sur la rigueur de l'analyse, la loyauté de la défense et le respect de la déontologie.",
      },
    ],
    validationNote:
      "Sous-domaines et juridictions d'intervention à confirmer expressément par KMA Légal avant publication définitive.",
  },
  {
    slug: "droit-civil",
    code: "02",
    shortTitle: "Droit civil",
    title: "Droit civil",
    confirmed: false,
    image: {
      src: MEDIA_ASSETS.domainCivil,
      alt: "Dossiers civils et contrats sur une table en pierre claire",
    },
    excerpt:
      "Accompagnement dans les litiges civils, la responsabilité, l'exécution des contrats, le recouvrement de créances et la protection des droits patrimoniaux.",
    introduction:
      "Le droit civil encadre les relations quotidiennes entre particuliers ainsi qu'entre personnes physiques et morales. Face à un inexécution contractuelle, un dommage ou un différend patrimonial, une analyse précise permet de clarifier les droits de chacun.",
    description:
      "L'examen d'un litige civil exige de confronter rigoureusement les engagements écrits ou verbaux, la réalité des préjudices invoqués et les moyens de preuve disponibles. L'objectif est d'identifier avec discernement les voies de résolution envisageables avant toute action.",
    issues: [
      "Inexécution ou mauvaise exécution d'obligations contractuelles",
      "Évaluation et réparation d'un préjudice matériel ou moral",
      "Difficultés de recouvrement de créances civiles",
      "Désaccords portant sur la propriété, la détention ou l'usage d'un bien",
    ],
    subdomains: [
      "Responsabilité civile",
      "Obligations et contrats",
      "Réparation des préjudices",
      "Litiges civils",
      "Recouvrement de créances",
      "Contentieux liés aux biens et aux droits patrimoniaux",
    ],
    situations: [
      "Contrat non respecté par une partie cocontractante",
      "Dommage causé par la faute d'un tiers et demande de réparation",
      "Créance impayée nécessitant une démarche structurée",
      "Différend patrimonial ou contestation relative à un bien",
    ],
    assistance: [
      "Lecture attentive des contrats, courriers et éléments factuels transmis",
      "Évaluation des risques, des moyens de preuve et des pistes envisageables",
      "Orientation sur une tentative de règlement amiable ou un recours contentieux",
      "Accompagnement et suivi rigoureux tout au long de la mission convenue",
    ],
    faqs: [
      {
        question: "Faut-il obligatoirement engager un procès en cas de litige civil ?",
        answer:
          "Non. Après analyse de la situation, l'avocat peut envisager avec vous des démarches amiables lorsqu'elles apparaissent adaptées aux intérêts en présence.",
      },
      {
        question: "Comment transmettre un contrat pour analyse ?",
        answer:
          "Dans un premier temps, décrivez brièvement votre besoin via la demande de consultation sans joindre de pièces confidentielles. Les modalités d'envoi sécurisé seront convenues après examen de votre demande.",
      },
    ],
    validationNote:
      "Contenu indicatif à vérifier par KMA Légal afin de confirmer les matières civiles ouvertes à l'accompagnement.",
  },
  {
    slug: "droit-du-travail",
    code: "03",
    shortTitle: "Droit du travail",
    title: "Droit du travail",
    confirmed: false,
    image: {
      src: MEDIA_ASSETS.domainTravail,
      alt: "Salle de réunion professionnelle sobre illustrant le dialogue et le droit du travail",
    },
    excerpt:
      "Conseil et assistance dans les relations individuelles de travail, la rédaction ou la rupture des contrats et la gestion des différends entre employeurs et travailleurs.",
    introduction:
      "Les relations de travail soulèvent des enjeux essentiels tant pour les travailleurs que pour les employeurs. La clarté des contrats, le respect des obligations réciproques et la gestion mesurée des ruptures permettent de prévenir ou de traiter efficacement les conflits.",
    description:
      "Qu'il s'agisse d'examiner un contrat de travail, de clarifier une situation de licenciement ou de démission, ou d'analyser un désaccord relatif à la rémunération et aux droits sociaux, chaque demande est traitée avec objectivité et discrétion.",
    issues: [
      "Formation, modification ou interprétation des clauses d'un contrat de travail",
      "Régularité et conséquences d'une rupture du contrat de travail",
      "Questions relatives à la rémunération, aux indemnités et aux droits sociaux",
      "Prévention et résolution des différends entre employeurs et travailleurs",
    ],
    subdomains: [
      "Relations individuelles de travail",
      "Contrats de travail",
      "Rupture du contrat de travail",
      "Licenciement et démission",
      "Rémunération et droits sociaux",
      "Conflits entre employeurs et travailleurs",
      "Contentieux du travail",
    ],
    situations: [
      "Travailleur confronté à un licenciement ou à un impayé de rémunération",
      "Employeur souhaitant sécuriser un contrat ou gérer une rupture sensible",
      "Questionnement sur la démission, le préavis ou les droits acquis",
      "Désaccord individuel évoluant vers un différend devant les instances compétentes",
    ],
    assistance: [
      "Analyse objective de la relation de travail et des documents disponibles",
      "Clarification des droits et obligations de chaque partie",
      "Accompagnement lors des échanges préalables ou démarches de résolution",
      "Défense des intérêts du client dans le cadre d'un suivi convenu",
    ],
    faqs: [
      {
        question: "L'avocat accompagne-t-il uniquement les travailleurs ?",
        answer:
          "Selon la nature de la demande et en l'absence de conflit d'intérêts, l'examen préalable permet de déterminer si l'avocat peut accompagner un travailleur ou un employeur.",
      },
      {
        question: "Les honoraires sont-ils indiqués sur le site ?",
        answer:
          "Non. Aucun tarif standard n'est affiché : les honoraires sont communiqués après examen individuel de votre demande.",
      },
    ],
    validationNote:
      "Périmètre exact d'intervention en droit du travail (travailleurs et/ou employeurs) à valider par KMA Légal.",
  },
  {
    slug: "droit-minier",
    code: "04",
    shortTitle: "Droit minier",
    title: "Droit minier",
    confirmed: false,
    image: {
      src: MEDIA_ASSETS.domainMinier,
      alt: "Paysage industriel minier sobre évoquant le secteur extractif du Lualaba en RDC",
    },
    excerpt:
      "Une approche juridique attentive aux réalités du secteur minier dans la province du Lualaba en RDC : réglementation, contrats, sous-traitance, foncier et litiges.",
    introduction:
      "Établi à Kolwezi au cœur de la province du Lualaba, l'avocat évolue dans un environnement économique où les activités minières occupent une place majeure. Les enjeux réglementaires, contractuels et fonciers liés au secteur exigent une analyse particulièrement rigoureuse.",
    description:
      "Le droit minier met en présence de multiples acteurs : opérateurs, partenaires, sous-traitants, communautés locales et propriétaires fonciers. Chaque relation comporte des obligations juridiques précises dont l'inobservation peut générer des différends complexes.",
    issues: [
      "Compréhension et respect de la réglementation minière applicable en RDC",
      "Sécurisation des relations contractuelles et commerciales du secteur",
      "Articulation entre activités minières et questions foncières",
      "Gestion structurée des litiges impliquant des opérateurs ou sous-traitants",
    ],
    subdomains: [
      "Réglementation minière en RDC",
      "Relations contractuelles dans le secteur minier",
      "Relations entre opérateurs et partenaires",
      "Questions foncières liées aux activités minières",
      "Obligations juridiques des opérateurs",
      "Litiges liés aux activités minières",
      "Questions relatives à la sous-traitance et aux relations commerciales du secteur",
    ],
    situations: [
      "Opérateur ou sous-traitant souhaitant clarifier ses engagements contractuels",
      "Question foncière ou de voisinage liée à une activité extractive",
      "Désaccord entre partenaires commerciaux dans la chaîne de sous-traitance minière",
      "Besoin d'analyse préalable sur les obligations réglementaires applicables",
    ],
    assistance: [
      "Analyse documentaire et contextuelle adaptée aux réalités du Lualaba",
      "Identification des points de vigilance contractuels et réglementaires",
      "Accompagnement dans la prévention ou le traitement des différends",
      "Suivi confidentiel et coordonné avec les représentants habilités",
    ],
    faqs: [
      {
        question: "Pourquoi le droit minier requiert-il une vigilance particulière à Kolwezi ?",
        answer:
          "La province du Lualaba concentre une activité minière importante impliquant des relations contractuelles, foncières et de sous-traitance exigeant une lecture attentive du cadre juridique applicable en RDC.",
      },
      {
        question: "Une demande en ligne vaut-elle confirmation de prise en charge ?",
        answer:
          "Non. Chaque demande est examinée préalablement par l'avocat, notamment pour vérifier la disponibilité et l'absence de conflit d'intérêts.",
      },
    ],
    validationNote:
      "Matières minières précises et typologie d'acteurs accompagnés à confirmer par KMA Légal avant présentation comme pratique confirmée.",
  },
  {
    slug: "droit-des-affaires",
    code: "05",
    shortTitle: "Droit des affaires",
    title: "Droit des affaires",
    confirmed: false,
    image: {
      src: MEDIA_ASSETS.domainAffaires,
      alt: "Contrat, balance de justice et marteau illustrant le droit des affaires",
    },
    excerpt:
      "Accompagnement juridique des entrepreneurs et des entreprises : contrats commerciaux, vie des sociétés, relations entre associés et contentieux commerciaux.",
    introduction:
      "Le développement d'une activité commerciale repose sur des engagements clairs et une organisation juridique solide. Qu'il s'agisse de structurer une société, d'encadrer une relation commerciale ou de gérer un différend, la rigueur juridique est un levier de sécurité.",
    description:
      "L'accompagnement en droit des affaires vise à éclairer les décisions des dirigeants et entrepreneurs dans la conduite de leurs activités courantes ou sensibles, tout en veillant à la protection de leurs intérêts contractuels et patrimoniaux.",
    issues: [
      "Structuration juridique de la création et du fonctionnement des sociétés",
      "Sécurisation des contrats commerciaux et des partenariats",
      "Prévention et gestion des tensions ou litiges entre associés",
      "Recouvrement de créances commerciales et suivi des contentieux",
    ],
    subdomains: [
      "Droit commercial",
      "Contrats commerciaux",
      "Création et fonctionnement des sociétés",
      "Relations entre associés",
      "Recouvrement de créances commerciales",
      "Contentieux commerciaux",
      "Accompagnement juridique des entreprises",
    ],
    situations: [
      "Entrepreneur souhaitant clarifier le cadre juridique de lancement de son activité",
      "Société confrontée à une rupture ou un litige commercial",
      "Associés en désaccord sur la gouvernance ou l'orientation de l'entreprise",
      "Créance commerciale impayée nécessitant une analyse et une action structurées",
    ],
    assistance: [
      "Évaluation préalable des besoins juridiques liés à l'activité économique",
      "Revue et clarification des engagements commerciaux",
      "Orientation sur les démarches amiables ou contentieuses adaptées",
      "Accompagnement confidentiel dans la durée selon les modalités convenues",
    ],
    faqs: [
      {
        question: "Comment se déroule la première prise de contact pour une entreprise ?",
        answer:
          "Il suffit d'exposer de manière synthétique le besoin de votre entreprise via la demande de consultation. Après examen préalable, l'avocat vous précisera les modalités d'échange et les honoraires.",
      },
      {
        question: "Les consultations peuvent-elles avoir lieu à distance ?",
        answer:
          "Oui. Selon accord après examen de la demande, les consultations peuvent avoir lieu en présentiel, par téléphone ou par WhatsApp.",
      },
    ],
    validationNote:
      "Détail des actes et prestations commerciales ou sociétaires effectivement proposés à confirmer par KMA Légal.",
  },
  {
    slug: "droit-de-la-famille",
    code: "06",
    shortTitle: "Droit de la famille",
    title: "Droit de la famille",
    confirmed: false,
    image: {
      src: MEDIA_ASSETS.domainFamille,
      alt: "Intérieur résidentiel lumineux et apaisant illustrant le droit de la famille",
    },
    excerpt:
      "Un cadre discret, humain et rigoureux pour les questions liées au mariage, à la séparation, aux enfants, à la filiation et aux successions.",
    introduction:
      "Les questions familiales touchent à l'intimité des personnes et comportent souvent une charge émotionnelle importante. Elles requièrent à la fois tact, écoute attentive et maîtrise des règles applicables afin de préserver les équilibres essentiels.",
    description:
      "Qu'il s'agisse d'anticiper l'organisation d'un patrimoine familial, d'être accompagné lors d'une séparation ou de clarifier une situation successorale, l'intervention privilégie la clarté des explications et la recherche de solutions mesurées.",
    issues: [
      "Compréhension des effets du mariage et des régimes matrimoniaux",
      "Protection des droits et de l'intérêt des enfants en cas de séparation",
      "Établissement ou contestation des liens de filiation",
      "Règlement des successions et prévention des litiges familiaux patrimoniaux",
    ],
    subdomains: [
      "Mariage et régimes matrimoniaux",
      "Divorce et séparation",
      "Garde des enfants",
      "Pension alimentaire",
      "Filiation",
      "Succession et questions familiales patrimoniales",
      "Litiges familiaux",
    ],
    situations: [
      "Couple souhaitant s'informer sur les implications d'un régime matrimonial",
      "Séparation ou divorce soulevant des questions de garde ou de pension",
      "Héritiers confrontés à des interrogations ou un désaccord successoral",
      "Situation familiale nécessitant un accompagnement discret et apaisé",
    ],
    assistance: [
      "Écoute confidentielle et bienveillante des circonstances personnelles",
      "Exposé accessible des règles et des enjeux familiaux ou patrimoniaux",
      "Accompagnement structuré dans les démarches amiables ou judiciaires",
      "Suivi attentif et respectueux de la sensibilité du dossier",
    ],
    faqs: [
      {
        question: "Les échanges en droit de la famille restent-ils strictement confidentiels ?",
        answer:
          "Oui. La confidentialité et le secret professionnel s'appliquent à l'ensemble des informations portées à la connaissance de l'avocat.",
      },
      {
        question: "Que se passe-t-il après l'envoi d'une demande de consultation ?",
        answer:
          "La demande est examinée préalablement par l'avocat. L'envoi du formulaire ne constitue pas une confirmation automatique de rendez-vous : les modalités d'échange et les honoraires sont précisés à l'issue de cet examen.",
      },
    ],
    validationNote:
      "Sous-domaines familiaux et successoraux à confirmer expressément par KMA Légal avant publication finale.",
  },
  {
    slug: "droit-medical",
    code: "07",
    shortTitle: "Droit médical",
    title: "Droit médical",
    confirmed: false,
    image: {
      src: MEDIA_ASSETS.domainMedical,
      alt: "Stéthoscope posé sur un ouvrage juridique à côté d'un marteau illustrant le droit médical",
    },
    excerpt:
      "Conseil, assistance et défense en matière de responsabilité médicale, de droits des patients, d'information médicale et de contentieux liés aux soins.",
    introduction:
      "Le droit médical touche directement à la santé, à la dignité et à la sécurité des personnes. Qu'il s'agisse d'un patient, d'un proche ou d'un professionnel de santé, toute situation liée à un acte de soin exige une analyse rigoureuse, mesurée et confidentielle.",
    description:
      "L'examen d'un dossier médical implique d'apprécier avec précision les faits, le respect des obligations d'information et de consentement, le dossier médical et les règles applicables à la responsabilité des établissements et praticiens.",
    issues: [
      "Respect des droits des patients, de l'information préalable et du consentement aux soins",
      "Analyse des conditions d'engagement de la responsabilité médicale ou hospitalière",
      "Évaluation des préjudices corporels ou moraux résultant d'un acte médical",
      "Protection de la confidentialité et accès régulier au dossier médical",
    ],
    subdomains: [
      "Responsabilité médicale et hospitalière",
      "Droits et protection des patients",
      "Information et consentement aux soins",
      "Accès au dossier médical et secret médical",
      "Indemnisation des préjudices liés aux soins",
      "Litiges entre patients, praticiens et établissements",
    ],
    situations: [
      "Patient ou famille s'interrogeant sur la prise en charge reçue ou une complication médicale",
      "Difficulté d'accès au dossier médical ou d'obtention d'explications claires",
      "Praticien ou établissement de santé souhaitant sécuriser ses obligations juridiques",
      "Différend nécessitant une évaluation préalable avant toute démarche amiable ou contentieuse",
    ],
    assistance: [
      "Écoute confidentielle et examen attentif des faits et pièces médicales transmises",
      "Clarification des droits applicables et des voies de recours envisageables",
      "Orientation sur une démarche amiable, une demande d'explication ou un suivi contentieux",
      "Accompagnement rigoureux et respectueux de la sensibilité du dossier",
    ],
    faqs: [
      {
        question: "Comment demander un premier avis en droit médical ?",
        answer:
          "Vous pouvez exposer synthétiquement la situation via le formulaire de demande de consultation, sans joindre de pièces médicales confidentielles dans un premier temps. Les modalités d'échange et d'envoi sécurisé sont communiquées après examen préalable.",
      },
      {
        question: "Le secret professionnel s'applique-t-il aux informations de santé transmises ?",
        answer:
          "Oui. L'ensemble des informations médicales et personnelles portées à la connaissance de l'avocat est strictement couvert par le secret professionnel.",
      },
    ],
    validationNote:
      "Sous-domaines médicaux et typologie d'acteurs accompagnés à confirmer expressément par KMA Légal avant publication définitive.",
  },
];

export function getAllExpertises(): ExpertiseItem[] {
  return EXPERTISES;
}

export function getExpertiseBySlug(slug: string): ExpertiseItem | undefined {
  return EXPERTISES.find((item) => item.slug === slug);
}
