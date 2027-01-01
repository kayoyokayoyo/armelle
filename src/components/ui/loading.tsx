"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowUpDown,
  CheckCircle2,
  Inbox,
  Loader2,
  Lock,
  RefreshCw,
  Scale,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*                                  Spinner                                   */
/* -------------------------------------------------------------------------- */

const SPINNER_SIZES = {
  xs: "h-3.5 w-3.5",
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-7 w-7",
  xl: "h-9 w-9",
} as const;

export interface SpinnerProps {
  size?: keyof typeof SPINNER_SIZES;
  className?: string;
  label?: string;
}

export function Spinner({
  size = "sm",
  className,
  label = "Chargement...",
}: SpinnerProps) {
  return (
    <span role="status" aria-live="polite" className="inline-flex items-center">
      <Loader2
        className={cn("animate-spin text-current", SPINNER_SIZES[size], className)}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Skeleton                                  */
/* -------------------------------------------------------------------------- */

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  rounded?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
}

const ROUNDED_MAP = {
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  "2xl": "rounded-2xl",
  full: "rounded-full",
} as const;

export function Skeleton({
  rounded = "lg",
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "skeleton-shimmer",
        ROUNDED_MAP[rounded],
        className
      )}
      {...props}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*                                Page Loader                                 */
/* -------------------------------------------------------------------------- */

export function PageLoader({
  label = "Chargement en cours…",
  description,
  fullScreen = false,
  className,
}: {
  label?: string;
  description?: string;
  fullScreen?: boolean;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center px-6 py-16 text-center",
        fullScreen && "fixed inset-0 z-50 bg-white/85 backdrop-blur-sm",
        className
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-200/80 bg-blue-50 text-gold-600 shadow-sm">
        <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
      </div>
      <p className="mt-4 text-sm font-semibold text-navy-950">{label}</p>
      {description && (
        <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           Composite Skeletons                              */
/* -------------------------------------------------------------------------- */

export function CardGridSkeleton({
  count = 4,
  columns = 4,
  className,
}: {
  count?: number;
  columns?: 2 | 3 | 4 | 5;
  className?: string;
}) {
  const gridCols =
    columns === 5
      ? "sm:grid-cols-2 lg:grid-cols-5"
      : columns === 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : columns === 3
      ? "sm:grid-cols-2 lg:grid-cols-3"
      : "sm:grid-cols-2";

  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:gap-4", gridCols, className)}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-10" rounded="xl" />
            <Skeleton className="h-4 w-4" rounded="full" />
          </div>
          <Skeleton className="mt-4 h-7 w-16" rounded="md" />
          <Skeleton className="mt-2 h-3.5 w-28" rounded="sm" />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({
  rows = 5,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className={cn("divide-y divide-slate-100", className)}>
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 py-3.5">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-24" rounded="sm" />
            <Skeleton className="h-4 w-2/3" rounded="sm" />
            <Skeleton className="h-3 w-1/2" rounded="sm" />
          </div>
          <Skeleton className="h-6 w-20 shrink-0" rounded="full" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({
  rows = 6,
  columns = 5,
  className,
}: {
  rows?: number;
  columns?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-slate-200 bg-white",
        className
      )}
    >
      <div className="border-b border-slate-100 bg-[#F4F7FA] px-5 py-3.5">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }).map((_, idx) => (
            <Skeleton key={idx} className="h-3.5 w-20" rounded="sm" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="grid items-center gap-4 px-5 py-4"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, colIdx) => (
              <Skeleton
                key={colIdx}
                className={cn("h-4", colIdx === 0 ? "w-3/4" : "w-2/3")}
                rounded="sm"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function FormSkeleton({
  fields = 4,
  className,
}: {
  fields?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "space-y-5 rounded-2xl border border-slate-200 bg-white p-6",
        className
      )}
    >
      {Array.from({ length: fields }).map((_, idx) => (
        <div key={idx} className="space-y-2">
          <Skeleton className="h-3.5 w-28" rounded="sm" />
          <Skeleton className="h-10 w-full" rounded="xl" />
        </div>
      ))}
      <div className="flex justify-end pt-2">
        <Skeleton className="h-10 w-36" rounded="xl" />
      </div>
    </div>
  );
}

export function DashboardSkeleton({
  statCount = 5,
}: {
  statCount?: 4 | 5;
}) {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement du tableau de bord">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-64" rounded="md" />
          <Skeleton className="h-4 w-80 max-w-full" rounded="sm" />
        </div>
        <div className="flex gap-2.5">
          <Skeleton className="h-9 w-32" rounded="xl" />
          <Skeleton className="h-9 w-32" rounded="xl" />
        </div>
      </div>

      <CardGridSkeleton count={statCount} columns={statCount} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <Skeleton className="h-4 w-44" rounded="sm" />
              <Skeleton className="h-3.5 w-16" rounded="sm" />
            </div>
            <ListSkeleton rows={4} />
          </div>
        </div>
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <Skeleton className="h-4 w-40" rounded="sm" />
              <Skeleton className="h-3.5 w-14" rounded="sm" />
            </div>
            <ListSkeleton rows={3} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Loading Button                               */
/* -------------------------------------------------------------------------- */

export interface LoadingButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  variant?: "primary" | "secondary" | "dark" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  leftIcon?: React.ReactNode;
}

const BUTTON_VARIANTS = {
  primary:
    "bg-action-500 text-white shadow-[var(--shadow-primary)] hover:bg-action-600 active:bg-action-700 focus-visible:ring-action-500",
  secondary:
    "border border-border-strong bg-white text-foreground hover:border-action-500 hover:bg-surface hover:text-action-500",
  dark: "bg-action-500 text-white shadow-[var(--shadow-primary)] hover:bg-action-600",
  ghost: "text-muted hover:bg-surface hover:text-foreground",
  danger:
    "border border-error-border bg-error-bg text-error hover:opacity-90 focus-visible:ring-error",
} as const;

const BUTTON_SIZES = {
  sm: "min-h-[38px] px-4 text-xs rounded-full gap-1.5",
  md: "min-h-[44px] px-5 text-sm rounded-full gap-2",
  lg: "min-h-[48px] px-6 text-sm rounded-full gap-2",
} as const;

export const LoadingButton = React.forwardRef<
  HTMLButtonElement,
  LoadingButtonProps
>(function LoadingButton(
  {
    loading = false,
    loadingText,
    variant = "primary",
    size = "md",
    leftIcon,
    disabled,
    className,
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center font-medium leading-[1.25] whitespace-nowrap transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
      {...props}
    >
      {loading ? <Spinner size="xs" /> : leftIcon}
      <span>{loading && loadingText ? loadingText : children}</span>
    </button>
  );
});

/* -------------------------------------------------------------------------- */
/*                           Empty & Error States                             */
/* -------------------------------------------------------------------------- */

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-surface/60 px-6 py-14 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-border-subtle bg-white text-muted-soft shadow-[var(--shadow-sm)]">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Une erreur est survenue",
  description = "Impossible de charger les données pour le moment. Veuillez réessayer.",
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-error-border bg-error-bg px-6 py-14 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-error-border bg-white text-error">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-[38px] items-center gap-2 rounded-full border border-error-border bg-white px-4 text-xs font-medium text-error transition-colors hover:bg-error-bg cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Réessayer</span>
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Async State                                 */
/* -------------------------------------------------------------------------- */

export function AsyncState({
  loading,
  error,
  empty,
  skeleton,
  emptyState,
  onRetry,
  children,
}: {
  loading: boolean;
  error?: string | null;
  empty?: boolean;
  skeleton?: React.ReactNode;
  emptyState?: React.ReactNode;
  onRetry?: () => void;
  children: React.ReactNode;
}) {
  if (loading) {
    return <>{skeleton ?? <PageLoader />}</>;
  }
  if (error) {
    return <ErrorState description={error} onRetry={onRetry} />;
  }
  if (empty) {
    return (
      <>
        {emptyState ?? (
          <EmptyState title="Aucune donnée disponible" />
        )}
      </>
    );
  }
  return <>{children}</>;
}

/* -------------------------------------------------------------------------- */
/*              KMA Légal — Composants de chargement & d'état                 */
/* -------------------------------------------------------------------------- */

export function SplashLoader({
  label = "Chargement en cours…",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-2xl bg-white px-6 py-12 text-center"
    >
      <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#EDF4FB]">
        <svg
          aria-hidden="true"
          viewBox="0 0 96 96"
          className="absolute inset-0 h-full w-full animate-spin"
        >
          <circle
            cx="48"
            cy="48"
            r="44"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className="text-[#CBD5E1] dark:text-[#2E4859]"
          />
          <circle
            cx="48"
            cy="48"
            r="44"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="72 205"
            className="text-[#2E68A6] dark:text-[#60A5FA]"
          />
        </svg>
        <Scale
          className="relative h-8 w-8 text-[#2E68A6]"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </div>
      <p className="font-display mt-5 text-lg font-bold tracking-[0.06em] uppercase text-[#18293A]">
        KMA Légal
      </p>
      <p className="mt-1.5 text-sm font-medium text-[#64748B]">{label}</p>
    </div>
  );
}

export function DotsLoader({
  label = "Chargement...",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden="true"
          className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#2E68A6]"
          style={{ animationDelay: `${i * 180}ms` }}
        />
      ))}
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function ProgressBar({
  label = "Téléversement du document...",
  value = 60,
  className,
}: {
  label?: string;
  value?: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-sm text-[#4A5A6B]">
        <span>{label}</span>
        <span className="font-semibold text-[#122126]">{clamped}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="h-2 w-full overflow-hidden rounded-full bg-[#eff6ff]"
      >
        <div
          className="h-full rounded-full bg-[#2E68A6] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function SiteCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[#E4EAF1] bg-white p-4",
        className
      )}
    >
      <Skeleton className="aspect-[16/10] w-full" rounded="lg" />
      <div className="mt-4 space-y-2.5">
        <Skeleton className="h-4 w-2/3" rounded="sm" />
        <Skeleton className="h-3.5 w-full" rounded="sm" />
        <Skeleton className="h-3.5 w-4/5" rounded="sm" />
      </div>
    </div>
  );
}

export function ChartSkeleton({ className }: { className?: string }) {
  const heights = ["38%", "64%", "48%", "86%", "58%", "76%"];
  return (
    <div
      className={cn(
        "rounded-xl border border-[#E4EAF1] bg-white p-5",
        className
      )}
      role="status"
      aria-label="Chargement du graphique"
    >
      <Skeleton className="mb-5 h-4 w-40" rounded="sm" />
      <div className="flex h-36 items-end gap-3">
        {heights.map((h, idx) => (
          <Skeleton
            key={idx}
            className="flex-1"
            rounded="md"
            style={{ height: h }}
          />
        ))}
      </div>
    </div>
  );
}

export function CaseListSkeleton({
  rows = 4,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "divide-y divide-[#E4EAF1] rounded-xl border border-[#E4EAF1] bg-white px-5",
        className
      )}
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3.5">
            <Skeleton className="h-10 w-10 shrink-0" rounded="full" />
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-40" rounded="sm" />
              <Skeleton className="h-3 w-24" rounded="sm" />
            </div>
          </div>
          <Skeleton className="h-6 w-20 shrink-0" rounded="full" />
        </div>
      ))}
    </div>
  );
}

export function ProfileSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 rounded-xl border border-[#E4EAF1] bg-white p-5",
        className
      )}
    >
      <Skeleton className="h-14 w-14 shrink-0" rounded="full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-44" rounded="sm" />
        <Skeleton className="h-3 w-56 max-w-full" rounded="sm" />
        <Skeleton className="h-3 w-32" rounded="sm" />
      </div>
    </div>
  );
}

export function ClientTimelineSkeleton({
  steps = 3,
  className,
}: {
  steps?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "space-y-4 rounded-xl border border-[#E4EAF1] bg-white p-5",
        className
      )}
    >
      {Array.from({ length: steps }).map((_, idx) => (
        <div key={idx} className="flex items-start gap-3.5">
          <Skeleton className="mt-0.5 h-6 w-6 shrink-0" rounded="full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-48" rounded="sm" />
            <Skeleton className="h-3 w-32" rounded="sm" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ClientDocumentsSkeleton({
  rows = 3,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "space-y-3 rounded-xl border border-[#E4EAF1] bg-white p-5",
        className
      )}
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 shrink-0" rounded="lg" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-44" rounded="sm" />
              <Skeleton className="h-3 w-24" rounded="sm" />
            </div>
          </div>
          <Skeleton className="h-8 w-8 shrink-0" rounded="lg" />
        </div>
      ))}
    </div>
  );
}

export function MessagesSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "space-y-3 rounded-xl border border-[#E4EAF1] bg-white p-5",
        className
      )}
    >
      <Skeleton className="h-11 w-3/4" rounded="xl" />
      <Skeleton className="ml-auto h-11 w-2/3" rounded="xl" />
      <Skeleton className="h-11 w-4/5" rounded="xl" />
    </div>
  );
}

export function LoadMoreIndicator({
  label = "Chargement des éléments suivants...",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center justify-center gap-2.5 py-4 text-sm text-[#4A5A6B]",
        className
      )}
    >
      <Spinner size="sm" className="text-[#2E68A6]" />
      <span>{label}</span>
    </div>
  );
}

export function OfflineState({
  onRetry,
  className,
}: {
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-[#fde68a] bg-[#fffbeb] px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#fef3c7] text-[#92400e]">
        <ArrowUpDown className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="text-base font-bold text-[#122126]">Vous êtes hors ligne</p>
      <p className="mt-1.5 max-w-sm text-sm text-[#4A5A6B]">
        La page se mettra à jour au retour du réseau.
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary mt-5">
          Réessayer
        </button>
      )}
    </div>
  );
}

export function SuccessState({
  title = "Demande enregistrée",
  description,
  trackingCode,
  action,
  className,
}: {
  title?: string;
  description?: string;
  trackingCode?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-[#abefc6] bg-[#ecfdf3] px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#d1fadf] text-[#067647]">
        <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-base font-bold text-[#122126]">{title}</p>
      {(description || trackingCode) && (
        <p className="mt-1.5 max-w-md text-sm text-[#4A5A6B]">
          {description ??
            (trackingCode
              ? `Votre numéro de suivi est ${trackingCode}. Conservez-le.`
              : null)}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SessionExpiredState({
  onReconnect,
  className,
}: {
  onReconnect?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-[#E4EAF1] bg-white px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#eff6ff] text-[#2E68A6]">
        <Lock className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="text-base font-bold text-[#122126]">Votre session a expiré</p>
      <p className="mt-1.5 max-w-sm text-sm text-[#4A5A6B]">
        Reconnectez-vous pour continuer.
      </p>
      {onReconnect && (
        <button type="button" onClick={onReconnect} className="btn-primary mt-5">
          Se reconnecter
        </button>
      )}
    </div>
  );
}

export function ToastBanner({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg border border-[#2E68A6]/40 bg-[#122126] px-4 py-3 text-sm font-medium text-white shadow-lg",
        className
      )}
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2E68A6]" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function MaintenanceState({ className }: { className?: string }) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-[#E4EAF1] bg-white px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#eff6ff] text-[#2E68A6]">
        <Settings className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="text-base font-bold text-[#122126]">Maintenance en cours</p>
      <p className="mt-1.5 max-w-sm text-sm text-[#4A5A6B]">
        Le service sera bientôt de retour.
      </p>
    </div>
  );
}
