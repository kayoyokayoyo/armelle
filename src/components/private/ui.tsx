import * as React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { EmptyState } from "@/components/ui/loading";
import { cn } from "@/lib/utils";

export {
  AsyncState,
  CardGridSkeleton,
  DashboardSkeleton,
  EmptyState,
  ErrorState,
  FormSkeleton,
  ListSkeleton,
  LoadingButton,
  PageLoader,
  Skeleton,
  Spinner,
  TableSkeleton,
} from "@/components/ui/loading";

export {
  AppModal,
  ConfirmDeleteModal,
  SuccessModal,
} from "@/components/ui/action-modals";

export type Tone = "neutral" | "info" | "warning" | "success" | "error";

/* -------------------------------------------------------------------------- */
/* Inputs, Selects, Textareas & Tables — formes Landry Net × palette KMA      */
/* -------------------------------------------------------------------------- */

export const inputClass =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-border-subtle bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-soft transition-colors hover:border-border-strong focus:border-action-500 focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-action-500/15 disabled:bg-surface disabled:text-muted-soft";

export const selectClass =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-border-subtle bg-white px-4 py-2.5 text-sm text-foreground transition-colors hover:border-border-strong focus:border-action-500 focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-action-500/15 disabled:bg-surface disabled:text-muted-soft";

export const textareaClass =
  "w-full rounded-[var(--radius-md)] border border-border-subtle bg-white px-4 py-3 text-sm text-foreground placeholder:text-muted-soft transition-colors hover:border-border-strong focus:border-action-500 focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-action-500/15 disabled:bg-surface disabled:text-muted-soft";

export const tableHeadClass =
  "border-b border-border-subtle bg-surface text-[11px] font-semibold uppercase tracking-wider text-muted";

export const tableRowClass =
  "border-b border-border-subtle last:border-b-0 bg-white transition-colors hover:bg-surface/60";

const TONE_CLASSES: Record<Tone, string> = {
  neutral:
    "border-slate-300 bg-slate-100 text-slate-700 dark:border-[#334B5C] dark:bg-[#1D303C] dark:text-[#E2E8F0]",
  info:
    "border-blue-200 bg-blue-50 text-blue-800 dark:border-[#3B82F6]/50 dark:bg-[#1E3A5F]/70 dark:text-[#BFDBFE]",
  warning:
    "border-amber-300 bg-amber-50 text-amber-900 dark:border-[#F59E0B]/50 dark:bg-[#451A03]/60 dark:text-[#FDE68A]",
  success:
    "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-[#10B981]/50 dark:bg-[#064E3B]/60 dark:text-[#A7F3D0]",
  error:
    "border-red-300 bg-red-50 text-red-900 dark:border-[#EF4444]/50 dark:bg-[#450A0A]/60 dark:text-[#FECACA]",
};

export function StatusBadge({
  label,
  tone = "neutral",
  className,
}: {
  label: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-tight whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
    >
      {label}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-action-500">
            {eyebrow}
          </p>
        )}
        <h1 className="truncate font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto sm:gap-2.5">
          {actions}
        </div>
      )}
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  contentClassName,
  headerClassName,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  headerClassName?: string;
}) {
  return (
    <section
      className={cn(
        "min-w-0 overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-white shadow-[var(--shadow-sm)]",
        className
      )}
    >
      {(title || description || action) && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-white px-5 py-4 sm:px-6",
            headerClassName
          )}
        >
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-[0.98rem] font-bold text-foreground">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-0.5 text-xs text-muted-soft">{description}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={cn("p-5 sm:p-6", contentClassName)}>{children}</div>
    </section>
  );
}

/**
 * StatCard épurée façon Landry Net :
 * label court, chiffre net, sous-titre discret — sans surcharge visuelle.
 */
export function StatCard({
  label,
  value,
  href,
  icon,
  tone = "default",
  hint,
  className,
}: {
  label: string;
  value: number | string;
  href: string;
  icon: React.ReactNode;
  tone?: "default" | "info" | "warning" | "error" | "success";
  hint?: string;
  className?: string;
}) {
  const accentText =
    tone === "error"
      ? "text-error"
      : tone === "warning"
      ? "text-warning"
      : tone === "success"
      ? "text-success"
      : "text-action-500";

  const iconTint =
    tone === "error"
      ? "bg-error-bg text-error"
      : tone === "warning"
      ? "bg-warning-bg text-warning"
      : tone === "success"
      ? "bg-success-bg text-success"
      : "bg-action-100 text-action-500";

  return (
    <Link
      href={href}
      className={cn(
        "group block rounded-[var(--radius-lg)] border border-border-subtle bg-white p-4 shadow-[var(--shadow-sm)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-md)] sm:p-5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-xs font-medium text-muted-soft">{label}</p>
        <span
          className={cn(
            "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105",
            iconTint
          )}
        >
          {icon}
        </span>
      </div>
      <p className="mt-2 font-display text-3xl font-bold leading-none tracking-tight text-foreground">
        {value}
      </p>
      {hint ? (
        <p className={cn("mt-2 truncate text-xs font-medium", accentText)}>
          {hint}
        </p>
      ) : (
        <p className="mt-2 truncate text-xs text-muted-soft">Voir le détail</p>
      )}
    </Link>
  );
}

/**
 * Tabs en pilules façon Landry Net × palette KMA Légal.
 */
export function UnderlineTabs<T extends string>({
  tabs,
  activeKey,
  onChange,
  className,
}: {
  tabs: ReadonlyArray<{ key: T; label: string; count?: number }>;
  activeKey: T;
  onChange: (key: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 scrollbar-hidden sm:flex-wrap",
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all whitespace-nowrap cursor-pointer",
              isActive
                ? "bg-action-500 text-white shadow-[var(--shadow-sm)]"
                : "border border-border-subtle bg-white text-muted hover:border-border-strong hover:text-foreground dark:border-[#243947] dark:bg-[#16262F] dark:text-[#C4D3E0] dark:hover:text-white"
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                  isActive
                    ? "bg-white/15 text-white"
                    : "bg-surface text-muted"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function ProgressBar({
  value,
  tone = "info",
}: {
  value: number;
  tone?: "info" | "success" | "warning" | "error";
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const fill =
    tone === "success"
      ? "bg-success"
      : tone === "warning"
      ? "bg-warning"
      : tone === "error"
      ? "bg-error"
      : "bg-action-500";
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-tint sm:w-24">
        <div
          className={cn("h-full rounded-full transition-all duration-300", fill)}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="text-[11px] font-semibold tabular-nums text-muted">
        {clamped}%
      </span>
    </div>
  );
}

export function EmptyBlock({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <EmptyState
      icon={icon}
      title={title}
      description={description}
      action={action}
    />
  );
}

export function FeedbackBanner({
  tone,
  message,
}: {
  tone: "success" | "error" | "info";
  message: string;
}) {
  const styles =
    tone === "success"
      ? "border-success-border bg-success-bg text-success"
      : tone === "error"
      ? "border-error-border bg-error-bg text-error"
      : "border-info-border bg-info-bg text-action-600";

  const Icon =
    tone === "success"
      ? CheckCircle2
      : tone === "error"
      ? AlertCircle
      : Info;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-center gap-2.5 rounded-[var(--radius-md)] border px-4 py-3 text-xs font-medium",
        styles
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function formatDateFr(
  value: string | null | undefined,
  withTime = false
): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(d);
}
