export type AppRole = "AVOCAT" | "CLIENT";
export type AccountStatus = "active" | "invited" | "suspended" | "revoked";
export type ClientType = "individual" | "company";
export type InvitationStatus = "pending" | "accepted" | "expired" | "revoked";

export type CaseStatusValue =
  | "draft"
  | "open"
  | "in_progress"
  | "awaiting_client"
  | "awaiting_third_party"
  | "on_hold"
  | "closed"
  | "archived";

export type CasePriority = "low" | "normal" | "high" | "urgent";
export type DocumentVisibility = "private" | "shared";
export type DocumentReviewStatus =
  | "pending_review"
  | "accepted"
  | "classified"
  | "replacement_requested"
  | "rejected";
export type DocumentSource = "lawyer_upload" | "client_submission" | "generated";
export type GenerationStatus = "draft" | "under_review" | "validated" | "exported" | "archived";

export type ConsultationStatus =
  | "new"
  | "under_review"
  | "needs_clarification"
  | "accepted"
  | "fees_communicated"
  | "scheduled"
  | "declined"
  | "closed";

export type ConsultationMode = "in_person" | "phone" | "whatsapp" | "email" | "tbd";
export type CalendarEventType =
  | "hearing"
  | "consultation"
  | "appointment"
  | "deadline"
  | "reminder"
  | "other";
export type CalendarEventStatus =
  | "scheduled"
  | "confirmed"
  | "rescheduled"
  | "cancelled"
  | "completed";
export type TaskStatus = "todo" | "in_progress" | "completed" | "cancelled";
export type MessageDeliveryStatus = "sent" | "delivered" | "read";
export type BlogPostStatus = "draft" | "scheduled" | "published" | "unpublished" | "archived";

export interface SessionContext {
  userId: string;
  email: string;
  fullName: string;
  role: AppRole;
  accountStatus: AccountStatus;
  clientId: string | null;
  timezone: string;
  avatarUrl: string | null;
}

export const CASE_STATUS_LABELS: Record<CaseStatusValue, { label: string; tone: "neutral" | "info" | "warning" | "success" | "error" }> = {
  draft: { label: "Brouillon", tone: "neutral" },
  open: { label: "Ouvert", tone: "info" },
  in_progress: { label: "En cours", tone: "info" },
  awaiting_client: { label: "Attente client", tone: "warning" },
  awaiting_third_party: { label: "Attente tiers", tone: "warning" },
  on_hold: { label: "Suspendu", tone: "neutral" },
  closed: { label: "Clôturé", tone: "success" },
  archived: { label: "Archivé", tone: "neutral" },
};

export const PRIORITY_LABELS: Record<CasePriority, { label: string; tone: "neutral" | "info" | "warning" | "error" }> = {
  low: { label: "Faible", tone: "neutral" },
  normal: { label: "Normale", tone: "info" },
  high: { label: "Élevée", tone: "warning" },
  urgent: { label: "Urgente", tone: "error" },
};

export const DOCUMENT_REVIEW_LABELS: Record<DocumentReviewStatus, { label: string; tone: "neutral" | "info" | "warning" | "success" | "error" }> = {
  pending_review: { label: "À examiner", tone: "warning" },
  accepted: { label: "Validé", tone: "success" },
  classified: { label: "Classé", tone: "info" },
  replacement_requested: { label: "Remplacement demandé", tone: "warning" },
  rejected: { label: "Refusé", tone: "error" },
};

export const CONSULTATION_STATUS_LABELS: Record<ConsultationStatus, { label: string; tone: "neutral" | "info" | "warning" | "success" | "error" }> = {
  new: { label: "Nouvelle", tone: "warning" },
  under_review: { label: "En examen", tone: "info" },
  needs_clarification: { label: "Précisions demandées", tone: "warning" },
  accepted: { label: "Acceptée", tone: "success" },
  fees_communicated: { label: "Honoraires communiqués", tone: "info" },
  scheduled: { label: "Modalités convenues", tone: "success" },
  declined: { label: "Déclinée", tone: "error" },
  closed: { label: "Clôturée", tone: "neutral" },
};

export const CONSULTATION_MODE_LABELS: Record<ConsultationMode, string> = {
  in_person: "Présentiel (Kolwezi)",
  phone: "Téléphone",
  whatsapp: "WhatsApp",
  email: "Email",
  tbd: "À convenir",
};

export const EVENT_TYPE_LABELS: Record<CalendarEventType, string> = {
  hearing: "Audience",
  consultation: "Consultation convenue",
  appointment: "Rendez-vous",
  deadline: "Échéance",
  reminder: "Rappel",
  other: "Autre événement",
};

export const EVENT_STATUS_LABELS: Record<CalendarEventStatus, string> = {
  scheduled: "Planifié",
  confirmed: "Confirmé",
  rescheduled: "Reporté",
  cancelled: "Annulé",
  completed: "Terminé",
};

export const TASK_STATUS_LABELS: Record<TaskStatus, { label: string; tone: "neutral" | "info" | "warning" | "success" | "error" }> = {
  todo: { label: "À faire", tone: "warning" },
  in_progress: { label: "En cours", tone: "info" },
  completed: { label: "Terminée", tone: "success" },
  cancelled: { label: "Annulée", tone: "neutral" },
};
