"use client";

import * as React from "react";
import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react";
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
        "animate-pulse bg-slate-200/80",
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
      <div className="border-b border-slate-100 bg-[#f8fafc] px-5 py-3.5">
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
    "bg-gold-500 text-white shadow-sm hover:bg-gold-600 focus-visible:outline-gold-500",
  secondary:
    "border border-slate-300 bg-white text-navy-950 hover:border-slate-400 hover:bg-slate-50",
  dark: "bg-navy-950 text-white hover:bg-navy-800",
  ghost: "text-slate-700 hover:bg-slate-100 hover:text-navy-950",
  danger: "bg-[#a12626] text-white hover:bg-[#891e1e]",
} as const;

const BUTTON_SIZES = {
  sm: "px-3.5 py-2 text-xs rounded-lg gap-1.5",
  md: "px-4 py-2.5 text-sm rounded-xl gap-2",
  lg: "px-6 py-3 text-sm rounded-xl gap-2",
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
        "inline-flex items-center justify-center font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60",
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
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-[#f8fafc] px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-400 shadow-xs">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <p className="text-sm font-semibold text-navy-950">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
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
        "flex flex-col items-center justify-center rounded-2xl border border-[#ecc1c1] bg-[#fdf0f0]/70 px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ecc1c1] bg-white text-[#a12626]">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold text-[#a12626]">{title}</p>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#7f1d1d]">
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#ecc1c1] bg-white px-4 py-2 text-xs font-semibold text-[#a12626] transition-colors hover:bg-[#fdf0f0]"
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
