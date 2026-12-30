import { PRIMITIVE_COLORS } from "./colors";

/**
 * KMA LÉGAL — Tokens sémantiques et correspondances d'états métier (v3.0).
 */
export const SEMANTIC_TOKENS = {
  primary: PRIMITIVE_COLORS.action[500],
  primaryHover: PRIMITIVE_COLORS.action[600],
  primaryActive: PRIMITIVE_COLORS.action[700],
  brandDark: PRIMITIVE_COLORS.slateDark[950],
  accent: PRIMITIVE_COLORS.action[500],
  accentStrong: PRIMITIVE_COLORS.action[600],
  background: PRIMITIVE_COLORS.surface.base,
  surface: PRIMITIVE_COLORS.surface.soft,
  surfaceTint: PRIMITIVE_COLORS.surface.tint,
  surfaceElevated: PRIMITIVE_COLORS.white,
  borderSubtle: PRIMITIVE_COLORS.surface.border,
  borderStrong: PRIMITIVE_COLORS.surface.borderStrong,
  textPrimary: PRIMITIVE_COLORS.slateDark[900],
  textSecondary: PRIMITIVE_COLORS.stone[600],
  textMuted: PRIMITIVE_COLORS.stone[500],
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
