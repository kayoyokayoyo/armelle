import * as React from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Info } from "lucide-react";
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

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  info: "bg-[#eff5fc] text-[#1d5ca0] border-[#c1d8f2]",
  warning: "bg-[#fdf5ea] text-[#9a5b13] border-[#ebd0ab]",
  success: "bg-[#eef7f3] text-[#1b6b4b] border-[#b7dccb]",
  error: "bg-[#fdf0f0] text-[#a12626] border-[#ecc1c1]",
};

const TONE_DOT_CLASSES: Record<Tone, string> = {
  neutral: "bg-slate-400",
  info: "bg-[#2E68A6]",
  warning: "bg-[#c27820]",
  success: "bg-[#1b6b4b]",
  error: "bg-[#a12626]",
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
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full", TONE_DOT_CLASSES[tone])}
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
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-gold-600">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl sm:text-[1.85rem] font-bold tracking-tight text-navy-950">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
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
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(18,33,38,0.03)]",
        className
      )}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#fbfcfe] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            {title && (
              <h2 className="text-[0.92rem] font-bold text-navy-950">{title}</h2>
            )}
            {description && (
              <p className="mt-0.5 text-xs text-slate-500">{description}</p>
            )}
          </div>
          {action}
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
}: {
  label: string;
  value: number | string;
  href: string;
  icon: React.ReactNode;
  tone?: "default" | "warning" | "error";
}) {
  const iconWrapper =
    tone === "error"
      ? "bg-[#fdf0f0] text-[#a12626] border-[#ecc1c1]"
      : tone === "warning"
      ? "bg-[#fdf5ea] text-[#9a5b13] border-[#ebd0ab]"
      : "bg-blue-50 text-gold-600 border-blue-200/80";

  return (
    <Link
      href={href}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5 shadow-[0_2px_10px_rgba(18,33,38,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-400/80 hover:shadow-[0_12px_26px_rgba(18,33,38,0.07)]"
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border transition-colors",
            iconWrapper
          )}
        >
          {icon}
        </span>
        <ArrowRight
          className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-gold-600"
          aria-hidden="true"
        />
      </div>
      <p className="mt-3 sm:mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight text-navy-950">
        {value}
      </p>
      <p className="mt-0.5 sm:mt-1 text-[0.72rem] sm:text-xs font-medium leading-snug text-slate-600">
        {label}
      </p>
    </Link>
  );
}

export function EmptyBlock({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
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
      ? "border-[#b7dccb] bg-[#eef7f3] text-[#1b6b4b]"
      : tone === "error"
      ? "border-[#ecc1c1] bg-[#fdf0f0] text-[#a12626]"
      : "border-[#c1d8f2] bg-[#eff5fc] text-[#1d5ca0]";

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
        "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium",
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
