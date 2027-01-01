"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Loader2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { StatusTone } from "../tokens/semantic";

/* -------------------------------------------------------------------------- */
/* Button & ButtonLink — forme pill Landry Net × palette KMA Légal            */
/* -------------------------------------------------------------------------- */

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "white";
export type ButtonSize = "sm" | "md" | "lg";

const BUTTON_BASE =
  "inline-flex items-center justify-center rounded-full font-medium leading-[1.25] whitespace-nowrap transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer shrink-0";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-action-500 text-white shadow-[var(--shadow-primary)] hover:bg-action-600 active:bg-action-700 focus-visible:ring-action-500",
  secondary:
    "border border-border-strong bg-white text-foreground hover:border-action-500 hover:bg-surface hover:text-action-500 focus-visible:ring-action-500",
  outline:
    "border border-border-strong bg-white text-foreground hover:border-action-500 hover:bg-surface hover:text-action-500 focus-visible:ring-action-500",
  ghost:
    "text-muted hover:bg-surface hover:text-foreground focus-visible:ring-action-500",
  danger:
    "border border-error-border bg-error-bg text-error hover:opacity-90 focus-visible:ring-error",
  white:
    "bg-white text-foreground shadow-[var(--shadow-sm)] hover:bg-surface focus-visible:ring-white",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "min-h-[38px] px-4 text-xs gap-1.5",
  md: "min-h-[44px] px-5 text-sm gap-2",
  lg: "min-h-[48px] px-6 text-sm gap-2",
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className);
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={buttonClassName({ variant, size, className })}
        {...props}
      >
        {loading && (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export interface ButtonLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  external?: boolean;
  children: React.ReactNode;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  external = false,
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  const classes = buttonClassName({ variant, size, className });

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={classes}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* IconButton                                                                 */
/* -------------------------------------------------------------------------- */

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: "outline" | "ghost" | "primary";
  size?: "sm" | "md";
}

export function IconButton({
  label,
  variant = "outline",
  size = "md",
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center justify-center rounded-full transition-colors cursor-pointer disabled:opacity-50 shrink-0",
        size === "sm" ? "h-8 w-8" : "h-9 w-9",
        variant === "primary" &&
          "bg-action-500 text-white hover:bg-action-600 shadow-[var(--shadow-sm)]",
        variant === "outline" &&
          "border border-border-subtle bg-white text-muted hover:border-border-strong hover:text-action-500",
        variant === "ghost" && "text-muted hover:bg-surface hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Badge & Tag                                                                */
/* -------------------------------------------------------------------------- */

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral:
    "border-slate-300 bg-slate-100 text-slate-700 dark:border-[#334B5C] dark:bg-[#1D303C] dark:text-[#E2E8F0]",
  info:
    "border-blue-200 bg-blue-50 text-blue-800 dark:border-[#3B82F6]/50 dark:bg-[#1E3A5F]/70 dark:text-[#BFDBFE]",
  success:
    "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-[#10B981]/50 dark:bg-[#064E3B]/60 dark:text-[#A7F3D0]",
  warning:
    "border-amber-300 bg-amber-50 text-amber-900 dark:border-[#F59E0B]/50 dark:bg-[#451A03]/60 dark:text-[#FDE68A]",
  error:
    "border-red-300 bg-red-50 text-red-900 dark:border-[#EF4444]/50 dark:bg-[#450A0A]/60 dark:text-[#FECACA]",
};

export function Badge({
  tone = "neutral",
  dark = false,
  className,
  children,
}: {
  tone?: StatusTone;
  dark?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-tight whitespace-nowrap",
        dark
          ? "border-transparent bg-navy-950 text-white"
          : TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Tag({
  onRemove,
  children,
  className,
}: {
  onRemove?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-white px-3 py-1 text-xs font-medium text-foreground",
        className
      )}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Retirer"
          className="text-muted-soft hover:text-foreground cursor-pointer"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Alert — forme rounded-[14px] Landry Net × palette KMA Légal                */
/* -------------------------------------------------------------------------- */

export type AlertVariant = "info" | "success" | "warning" | "error";

const ALERT_STYLES: Record<AlertVariant, { box: string; icon: typeof Info }> = {
  info: {
    box: "border-info-border bg-info-bg text-foreground",
    icon: Info,
  },
  success: {
    box: "border-success-border bg-success-bg text-success",
    icon: CheckCircle2,
  },
  warning: {
    box: "border-warning-border bg-warning-bg text-warning",
    icon: AlertTriangle,
  },
  error: {
    box: "border-error-border bg-error-bg text-error",
    icon: AlertCircle,
  },
};

export function Alert({
  variant = "info",
  children,
  className = "",
}: {
  variant?: AlertVariant;
  children: React.ReactNode;
  className?: string;
}) {
  const { box, icon: Icon } = ALERT_STYLES[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-[var(--radius-md)] border px-4 py-3 text-xs font-medium leading-relaxed",
        box,
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="flex-1">{children}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Avatar                                                                     */
/* -------------------------------------------------------------------------- */

export function Avatar({
  initials,
  size = "md",
  tone = "navy",
  className,
}: {
  initials: string;
  size?: "sm" | "md" | "lg";
  tone?: "navy" | "ivory" | "gold";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold uppercase select-none",
        size === "sm" && "h-8 w-8 text-xs",
        size === "md" && "h-10 w-10 text-sm",
        size === "lg" && "h-12 w-12 text-base",
        tone === "navy" && "bg-navy-950 text-white",
        tone === "ivory" && "bg-surface text-foreground border border-border-subtle",
        tone === "gold" && "bg-action-100 text-action-600 border border-action-200",
        className
      )}
    >
      {initials.slice(0, 2)}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Divider & Card — forme rounded-[20px] Landry Net × palette KMA Légal       */
/* -------------------------------------------------------------------------- */

export function Divider({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <hr
      className={cn(
        "border-0 h-px w-full",
        tone === "light" ? "bg-white/14" : "bg-border-subtle",
        className
      )}
    />
  );
}

export type CardVariant = "default" | "subtle" | "interactive" | "dark";

const CARD_VARIANTS: Record<CardVariant, string> = {
  default: "border border-border-subtle bg-white shadow-[var(--shadow-sm)]",
  subtle: "border border-border-subtle bg-surface",
  interactive:
    "border border-border-subtle bg-white shadow-[var(--shadow-sm)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-md)]",
  dark: "bg-navy-950 text-white shadow-[var(--shadow-md)]",
};

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  elevated?: boolean;
}

export function Card({
  variant = "default",
  elevated = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] p-6",
        CARD_VARIANTS[variant],
        elevated && "shadow-[var(--shadow-md)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tabs — onglets pilules Landry Net × palette KMA Légal                      */
/* -------------------------------------------------------------------------- */

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

export function Tabs({
  items,
  activeId,
  onChange,
  ariaLabel = "Onglets",
  className,
}: {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn("flex flex-wrap gap-2", className)}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all cursor-pointer",
              active
                ? "bg-action-500 text-white shadow-[var(--shadow-sm)]"
                : "border border-border-subtle bg-white text-muted hover:border-border-strong hover:text-foreground dark:border-[#243947] dark:bg-[#16262F] dark:text-[#C4D3E0] dark:hover:text-white"
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                  active
                    ? "bg-white/15 text-white"
                    : "bg-surface text-muted"
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Modal, ConfirmModal & Drawer — rounded-[20px] Landry Net × palette KMA     */
/* -------------------------------------------------------------------------- */

const MODAL_SIZE_CLS = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
} as const;

export function Modal({
  open,
  title,
  description,
  size = "md",
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  description?: string;
  size?: keyof typeof MODAL_SIZE_CLS;
  onClose: () => void;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className={cn(
          "max-h-[90dvh] w-full overflow-y-auto rounded-[var(--radius-lg)] border border-border-subtle bg-white p-6 shadow-[var(--shadow-md)]",
          MODAL_SIZE_CLS[size]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="font-display text-base font-bold text-foreground"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-soft transition-colors hover:bg-surface hover:text-foreground cursor-pointer shrink-0"
            aria-label="Fermer la fenêtre"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {children && (
          <div className="mt-5 text-sm leading-relaxed text-muted">
            {children}
          </div>
        )}
        {footer && (
          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-border-subtle pt-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  confirmVariant = "danger",
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: "primary" | "danger";
  loading?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      description={description}
      size="sm"
    >
      <div className="flex items-center justify-end gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={loading}
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          variant={confirmVariant}
          size="sm"
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export function Drawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  React.useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-navy-950/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-[var(--shadow-md)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
          <h3 className="font-display text-base font-bold text-foreground">
            {title}
          </h3>
          <IconButton
            label="Fermer le panneau"
            variant="ghost"
            size="sm"
            onClick={onClose}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 text-sm text-muted">
          {children}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Pagination — cercles pill Landry Net × palette KMA Légal                   */
/* -------------------------------------------------------------------------- */

export function Pagination({
  page,
  totalPages,
  onPageChange,
  className,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      className={cn("mt-8 flex items-center justify-center gap-1.5", className)}
      aria-label="Pagination"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-white text-muted transition-colors hover:border-border-strong hover:text-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
        aria-label="Page précédente"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "inline-flex h-9 w-9 items-center justify-center rounded-full text-xs font-medium transition-colors cursor-pointer",
            p === page
              ? "bg-action-500 text-white shadow-[var(--shadow-sm)]"
              : "border border-border-subtle bg-white text-muted hover:border-border-strong hover:text-foreground"
          )}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-white text-muted transition-colors hover:border-border-strong hover:text-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
        aria-label="Page suivante"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/* Feedback States: Toast, FloatingToast, Empty, Loading, Skeleton, Error     */
/* -------------------------------------------------------------------------- */

export function Toast({
  tone = "info",
  title,
  description,
  className,
}: {
  tone?: Exclude<StatusTone, "neutral">;
  title: string;
  description?: string;
  className?: string;
}) {
  const Icon =
    tone === "success" ? CheckCircle2 : tone === "error" ? AlertCircle : Info;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-sm shadow-[var(--shadow-sm)]",
        TONE_CLASSES[tone],
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">{title}</p>
        {description && <p className="mt-0.5 text-xs opacity-90">{description}</p>}
      </div>
    </div>
  );
}

export function FloatingToast({
  open,
  message,
  variant = "info",
  onClose,
  durationMs = 4000,
}: {
  open: boolean;
  message: string;
  variant?: "info" | "success" | "error";
  onClose: () => void;
  durationMs?: number;
}) {
  React.useEffect(() => {
    if (!open) return;
    const t = setTimeout(onClose, durationMs);
    return () => clearTimeout(t);
  }, [open, durationMs, onClose]);

  if (!open) return null;

  const Icon =
    variant === "success"
      ? CheckCircle2
      : variant === "error"
        ? AlertCircle
        : Info;

  const accentClass =
    variant === "success"
      ? "text-emerald-400"
      : variant === "error"
        ? "text-red-400"
        : "text-action-200";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-full border border-white/10 bg-navy-950 px-4 py-3 text-xs font-medium text-white shadow-[var(--shadow-md)]"
    >
      <Icon className={cn("h-4 w-4 shrink-0", accentClass)} aria-hidden="true" />
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="rounded-full p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        aria-label="Fermer la notification"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-surface/60 px-6 py-14 text-center",
        className
      )}
    >
      {icon && (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-border-subtle bg-white text-action-500 shadow-[var(--shadow-sm)]">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = "Chargement en cours…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 py-10 text-sm font-medium text-muted"
    >
      <Loader2
        className="h-4 w-4 animate-spin text-action-500"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("skeleton-shimmer rounded-[var(--radius-sm)]", className)}
    />
  );
}

export function ErrorState({
  title = "Une erreur est survenue",
  description = "Impossible de charger ces données pour le moment. Veuillez réessayer.",
  action,
  className,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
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
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
