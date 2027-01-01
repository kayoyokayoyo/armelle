export interface TestimonialItem {
  id: string;
  quote: string;
  authorLabel: string;
  context: string;
  isPlaceholder?: boolean;
}

/**
 * Emplacements de témoignages clients — KMA Légal.
 * Par respect strict de la déontologie et des règles du dépôt :
 * aucun nom de personne ni avis fictif n'est inventé.
 * Remplacez simplement les entrées ci-dessous par des témoignages réels
 * et expressément autorisés.
 */
export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "slot-1",
    quote:
      "Emplacement réservé à un témoignage client réel et autorisé concernant un accompagnement en conseil juridique.",
    authorLabel: "Client autorisé — à publier",
    context: "Conseil & prévention",
    isPlaceholder: true,
  },
  {
    id: "slot-2",
    quote:
      "Emplacement réservé à un témoignage client réel et autorisé concernant l'assistance et le suivi d'un dossier.",
    authorLabel: "Client autorisé — à publier",
    context: "Assistance & suivi",
    isPlaceholder: true,
  },
  {
    id: "slot-3",
    quote:
      "Emplacement réservé à un témoignage client réel et autorisé concernant la représentation et la défense.",
    authorLabel: "Client autorisé — à publier",
    context: "Défense & représentation",
    isPlaceholder: true,
  },
];
