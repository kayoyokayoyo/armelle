import * as React from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MessageSquare,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CASE_STATUS_META,
  DOCUMENT_STATUS_META,
  type StatusTone,
} from "../tokens/semantic";
import { Avatar, Badge, Button } from "./primitives";
import { Timeline, type TimelineEvent } from "./data-display";

/* 1. CaseStatus */
export function CaseStatus({
  status,
}: {
  status: keyof typeof CASE_STATUS_META;
}) {
  const meta = CASE_STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

/* 2. DocumentStatus */
export function DocumentStatus({
  status,
}: {
  status: keyof typeof DOCUMENT_STATUS_META;
}) {
  const meta = DOCUMENT_STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

/* 3. CaseCard */
export function CaseCard({
  reference,
  title,
  domain,
  clientName,
  status,
  updatedAt,
}: {
  reference: string;
  title: string;
  domain: string;
  clientName: string;
  status: keyof typeof CASE_STATUS_META;
  updatedAt: string;
}) {
  return (
    <article className="rounded-[var(--radius-lg)] border border-border-subtle bg-white p-5 shadow-[var(--shadow-sm)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-md)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-action-500">
          {reference}
        </span>
        <CaseStatus status={status} />
      </div>
      <h4 className="mt-3 font-display text-lg font-bold text-foreground">{title}</h4>
      <p className="mt-1 text-xs text-muted">
        {domain} · Client : {clientName}
      </p>
      <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 text-xs text-muted-soft">
        <span>Dernière mise à jour</span>
        <time>{updatedAt}</time>
      </div>
    </article>
  );
}

/* 4. CaseTimeline */
export function CaseTimeline({ events }: { events: TimelineEvent[] }) {
  return <Timeline events={events} />;
}

/* 5. ClientProfile */
export function ClientProfile({
  name,
  initials,
  email,
  phone,
  casesCount,
}: {
  name: string;
  initials: string;
  email: string;
  phone?: string;
  casesCount: number;
}) {
  return (
    <div className="flex items-start gap-4 rounded-[var(--radius-lg)] border border-border-subtle bg-white p-5 shadow-[var(--shadow-sm)]">
      <Avatar initials={initials} size="lg" />
      <div className="min-w-0 flex-1">
        <h4 className="font-display text-lg font-bold text-foreground truncate">{name}</h4>
        <div className="mt-2 space-y-1 text-xs text-muted">
          <p className="flex items-center gap-2 truncate">
            <Mail className="h-3.5 w-3.5 text-action-500 shrink-0" aria-hidden="true" />
            {email}
          </p>
          {phone && (
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-action-500 shrink-0" aria-hidden="true" />
              {phone}
            </p>
          )}
        </div>
        <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-soft">
          {casesCount} dossier{casesCount > 1 ? "s" : ""} associé{casesCount > 1 ? "s" : ""}
        </p>
      </div>
    </div>
  );
}

/* 6. LegalDocument */
export function LegalDocument({
  title,
  category,
  updatedAt,
  status,
  sizeLabel,
}: {
  title: string;
  category: string;
  updatedAt: string;
  status: keyof typeof DOCUMENT_STATUS_META;
  sizeLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-navy-950/10 py-4">
      <div className="flex items-start gap-3">
        <FileText className="mt-0.5 h-4 w-4 text-gold-600 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-sm font-medium text-navy-950">{title}</p>
          <p className="mt-0.5 text-xs text-stone-500">
            {category} · {updatedAt}
            {sizeLabel ? ` · ${sizeLabel}` : ""}
          </p>
        </div>
      </div>
      <DocumentStatus status={status} />
    </div>
  );
}

/* 7. AppointmentCard (espace privé uniquement) */
export function AppointmentCard({
  title,
  date,
  time,
  mode,
  tone = "info",
}: {
  title: string;
  date: string;
  time: string;
  mode: string;
  tone?: StatusTone;
}) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-border-subtle bg-white p-5 shadow-[var(--shadow-sm)]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
          <Calendar className="h-3.5 w-3.5 text-action-500" aria-hidden="true" />
          {date} · {time}
        </span>
        <Badge tone={tone}>{mode}</Badge>
      </div>
      <h4 className="mt-3 font-display text-base font-bold text-foreground">{title}</h4>
    </div>
  );
}

/* 8. ConsultationSummary */
export function ConsultationSummary({
  domain,
  requestType,
  preferredContact,
  statusLabel = "En attente d'examen préalable",
}: {
  domain: string;
  requestType: string;
  preferredContact: string;
  statusLabel?: string;
}) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-border-subtle bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-action-500">
          Demande de consultation
        </p>
        <Badge tone="warning">{statusLabel}</Badge>
      </div>
      <dl className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-muted-soft">Domaine</dt>
          <dd className="mt-0.5 font-medium text-foreground">{domain}</dd>
        </div>
        <div>
          <dt className="text-muted-soft">Nature</dt>
          <dd className="mt-0.5 font-medium text-foreground">{requestType}</dd>
        </div>
        <div>
          <dt className="text-muted-soft">Modalité souhaitée</dt>
          <dd className="mt-0.5 font-medium text-foreground">{preferredContact}</dd>
        </div>
      </dl>
    </div>
  );
}

/* 9. TaskItem */
export function TaskItem({
  title,
  dueDate,
  completed = false,
}: {
  title: string;
  dueDate: string;
  completed?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-navy-950/10 py-3.5 text-sm">
      <div className="flex items-center gap-3">
        <CheckCircle2
          className={cn(
            "h-4 w-4 shrink-0",
            completed ? "text-success" : "text-stone-300"
          )}
          aria-hidden="true"
        />
        <span className={cn(completed ? "line-through text-stone-400" : "text-navy-950")}>
          {title}
        </span>
      </div>
      <span className="shrink-0 text-xs text-stone-500">{dueDate}</span>
    </div>
  );
}

/* 10. DeadlineIndicator */
export function DeadlineIndicator({
  label,
  dueDate,
  urgency = "info",
}: {
  label: string;
  dueDate: string;
  urgency?: "info" | "warning" | "error";
}) {
  return (
    <div className="inline-flex items-center gap-2">
      <Clock className="h-3.5 w-3.5 text-stone-500" aria-hidden="true" />
      <span className="text-xs text-navy-950">{label}</span>
      <Badge tone={urgency}>{dueDate}</Badge>
    </div>
  );
}

/* 11. CommunicationHistory */
export function CommunicationHistory({
  messages,
}: {
  messages: Array<{ id: string; sender: string; excerpt: string; date: string; unread?: boolean }>;
}) {
  return (
    <ul className="divide-y divide-border-subtle rounded-[var(--radius-lg)] border border-border-subtle bg-white shadow-[var(--shadow-sm)]">
      {messages.map((msg) => (
        <li key={msg.id} className="flex items-start gap-3 px-5 py-4">
          <MessageSquare
            className={cn(
              "mt-0.5 h-4 w-4 shrink-0",
              msg.unread ? "text-action-500" : "text-muted-soft"
            )}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">{msg.sender}</p>
              <time className="text-xs text-muted-soft">{msg.date}</time>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted">{msg.excerpt}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* 12. CaseActivity */
export function CaseActivity({
  entries,
}: {
  entries: Array<{ id: string; title: string; author: string; date: string }>;
}) {
  return (
    <ul className="space-y-3">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex flex-wrap items-baseline justify-between gap-2 border-l-2 border-gold-400/70 pl-4 py-1 text-sm"
        >
          <span>
            <strong className="font-medium text-navy-950">{entry.title}</strong>
            <span className="text-stone-500"> — {entry.author}</span>
          </span>
          <time className="text-xs text-stone-500">{entry.date}</time>
        </li>
      ))}
    </ul>
  );
}

/* 13. DocumentValidation */
export function DocumentValidation({
  documentName,
  onValidate,
  onRequestRevision,
}: {
  documentName: string;
  onValidate?: () => void;
  onRequestRevision?: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-border-subtle bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 text-action-500 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-foreground">{documentName}</p>
          <p className="mt-0.5 text-xs text-muted">
            Vérification requise avant validation définitive du document.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Button size="sm" variant="outline" onClick={onRequestRevision}>
          À compléter
        </Button>
        <Button size="sm" variant="primary" onClick={onValidate}>
          Valider
        </Button>
      </div>
    </div>
  );
}
