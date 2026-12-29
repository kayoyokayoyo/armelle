import { PRIMITIVE_COLORS } from "./colors";

/**
 * KMA JURIDIQUE — Tokens sémantiques et correspondances d'états métier (v2.0.0).
 */
export const SEMANTIC_TOKENS = {
  primary: PRIMITIVE_COLORS.gold[500],
  primaryHover: PRIMITIVE_COLORS.gold[600],
  primaryActive: PRIMITIVE_COLORS.navy[900],
  brandDark: PRIMITIVE_COLORS.navy[950],
  accent: PRIMITIVE_COLORS.gold[500],
  accentStrong: PRIMITIVE_COLORS.gold[600],
  background: PRIMITIVE_COLORS.ivory[50],
  surface: PRIMITIVE_COLORS.ivory[100],
  surfaceElevated: PRIMITIVE_COLORS.white,
  borderSubtle: PRIMITIVE_COLORS.stone[200],
  borderStrong: PRIMITIVE_COLORS.stone[300],
  textPrimary: PRIMITIVE_COLORS.navy[950],
  textSecondary: PRIMITIVE_COLORS.stone[700],
  textMuted: PRIMITIVE_COLORS.stone[600],
} as const;

export type StatusTone = "neutral" | "info" | "success" | "warning" | "error";

export const CASE_STATUS_META: Record<
  "nouveau" | "en_examen" | "en_cours" | "en_attente" | "cloture" | "archive",
  { label: string; tone: StatusTone }
> = {
  nouveau: { label: "Nouveau", tone: "info" },
  en_examen: { label: "En examen", tone: "warning" },
  en_cours: { label: "En cours", tone: "info" },
  en_attente: { label: "En attente", tone: "warning" },
  cloture: { label: "Clôturé", tone: "success" },
  archive: { label: "Archivé", tone: "neutral" },
};

export const DOCUMENT_STATUS_META: Record<
  "brouillon" | "transmis" | "en_verification" | "valide" | "a_completer" | "rejete",
  { label: string; tone: StatusTone }
> = {
  brouillon: { label: "Brouillon", tone: "neutral" },
  transmis: { label: "Transmis", tone: "info" },
  en_verification: { label: "En vérification", tone: "warning" },
  valide: { label: "Validé", tone: "success" },
  a_completer: { label: "À compléter", tone: "warning" },
  rejete: { label: "Non conforme", tone: "error" },
};
