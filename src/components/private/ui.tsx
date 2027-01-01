import * as React from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, CheckCircle2, Info } from "lucide-react";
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

export const inputClass =
  "h-[42px] w-full rounded-md border border-border-strong bg-white px-3.5 text-sm text-foreground placeholder:text-muted-soft transition-colors focus:border-action-500 focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-action-500/15 disabled:bg-surface disabled:text-muted";

export const selectClass =
  "h-[42px] w-full rounded-md border border-border-strong bg-white px-3.5 text-sm text-foreground transition-colors focus:border-action-500 focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-action-500/15 disabled:bg-surface disabled:text-muted";

export const textareaClass =
  "w-full rounded-md border border-border-strong bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-soft transition-colors focus:border-action-500 focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-action-500/15 disabled:bg-surface disabled:text-muted";

export const tableHeadClass =
  "border-b border-[#E4EAF1] bg-[#F8FAFC] text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-[#64748B]";

export const tableRowClass =
  "border-b border-[#EEF2F6] last:border-b-0 bg-white transition-colors hover:bg-[#F8FAFC]";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
  info: "bg-[#EDF4FB] text-[#1E5693] border-[#B6D4F0]",
  warning: "bg-[#FEF7EA] text-[#9A5B13] border-[#F2D199]",
  success: "bg-[#ECFDF5] text-[#0F7652] border-[#A7E8CB]",
  error: "bg-[#FEF0F0] text-[#B42318] border-[#F2BFC0]",
};

const TONE_DOT_CLASSES: Record<Tone, string> = {
  neutral: "bg-[#64748B]",
  info: "bg-[#2E68A6]",
  warning: "bg-[#C27820]",
  success: "bg-[#0F7652]",
  error: "bg-[#B42318]",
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
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[0.7rem] font-semibold whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 shrink-0 rounded-full", TONE_DOT_CLASSES[tone])}
        aria-hidden="true"
      />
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
    <div className="mb-5 flex flex-col gap-3.5 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-[1.7rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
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
        "overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-[var(--shadow-card)]",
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
              <h2 className="font-display text-[0.95rem] font-bold text-foreground">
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

export function StatCard({
  label,
  value,
  href,
  icon,
  tone = "default",
  hint,
}: {
  label: string;
  value: number | string;
  href: string;
  icon: React.ReactNode;
  tone?: "default" | "info" | "warning" | "error" | "success";
  hint?: string;
}) {
  const iconWrapper =
    tone === "error"
      ? "bg-[#FEF0F0] text-[#B42318] border-[#F2BFC0]"
      : tone === "warning"
      ? "bg-[#FEF7EA] text-[#9A5B13] border-[#F2D199]"
      : tone === "success"
      ? "bg-[#ECFDF5] text-[#0F7652] border-[#A7E8CB]"
      : "bg-[#EDF4FB] text-[#2E68A6] border-[#B6D4F0]";

  const hintColor =
    tone === "error"
      ? "text-[#B42318]"
      : tone === "warning"
      ? "text-[#9A5B13]"
      : tone === "success"
      ? "text-[#0F7652]"
      : "text-[#2E68A6]";

  return (
    <Link
      href={href}
      className="group relative flex flex-col gap-2.5 rounded-2xl border border-border-subtle bg-white p-3.5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-card-hover)] sm:flex-row sm:items-center sm:gap-3.5 sm:p-5"
    >
      <div className="flex items-center justify-between sm:contents">
        <span
          className={cn(
            "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-transform duration-200 group-hover:scale-105 sm:h-11 sm:w-11",
            iconWrapper
          )}
        >
          {icon}
        </span>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-0.5 text-[0.7rem] font-semibold sm:hidden",
            hint ? hintColor : "text-muted-soft group-hover:text-action-500"
          )}
        >
          {hint && <span>{hint}</span>}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-display text-2xl font-bold leading-none tracking-tight text-foreground sm:text-[1.65rem]">
            {value}
          </p>
          <span
            className={cn(
              "hidden shrink-0 items-center gap-0.5 text-[0.7rem] font-semibold sm:inline-flex",
              hint ? hintColor : "text-muted-soft group-hover:text-action-500"
            )}
          >
            {hint && <span>{hint}</span>}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-1 truncate text-xs font-medium text-muted-soft sm:mt-1.5">
          {label}
        </p>
      </div>
    </Link>
  );
}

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
        "flex items-center gap-5 overflow-x-auto border-b border-border-subtle scrollbar-hidden",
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
              "relative shrink-0 pb-2.5 text-xs font-semibold transition-colors whitespace-nowrap",
              isActive
                ? "text-action-500"
                : "text-muted-soft hover:text-foreground"
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === "number" && (
              <span
                className={cn(
                  "ml-1.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[0.65rem] font-bold",
                  isActive
                    ? "bg-action-100 text-action-600"
                    : "bg-surface-tint text-muted-soft"
                )}
              >
                {tab.count}
              </span>
            )}
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-action-500"
              />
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
      <span className="text-[0.7rem] font-semibold tabular-nums text-muted">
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
        "flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium",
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
