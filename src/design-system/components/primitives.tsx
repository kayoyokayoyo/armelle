import * as React from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StatusTone } from "../tokens/semantic";

/* -------------------------------------------------------------------------- */
/* Button — aligned with global KMA Légal button system (globals.css)         */
/* -------------------------------------------------------------------------- */

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  outline:
    "inline-flex h-[42px] items-center justify-center gap-2 rounded-md border border-border-strong bg-white px-5 text-sm font-semibold text-foreground whitespace-nowrap transition-colors hover:border-action-500 hover:bg-surface hover:text-action-500",
  ghost:
    "inline-flex h-[42px] items-center justify-center gap-2 rounded-md border border-transparent bg-transparent px-4 text-sm font-semibold text-muted whitespace-nowrap transition-colors hover:bg-surface hover:text-foreground",
  danger:
    "inline-flex h-[42px] items-center justify-center gap-2 rounded-md border border-error bg-error px-5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:opacity-90",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size: _size, loading, disabled, children, ...props }, ref) => {
    void _size;
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "focus-visible:outline-2 focus-visible:outline-action-500 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
          BUTTON_VARIANTS[variant],
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

/* -------------------------------------------------------------------------- */
/* IconButton                                                                 */
/* -------------------------------------------------------------------------- */

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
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
        "inline-flex items-center justify-center rounded-md transition-colors cursor-pointer disabled:opacity-50",
        size === "sm" ? "h-8 w-8" : "h-10 w-10",
        variant === "primary" && "bg-action-500 text-white hover:bg-action-600",
        variant === "outline" &&
          "border border-border-strong bg-white text-foreground hover:border-action-500 hover:bg-surface hover:text-action-500",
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
  neutral: "bg-surface text-muted border-border-subtle",
  info: "bg-info-bg text-info border-info-border",
  success: "bg-success-bg text-success border-success-border",
  warning: "bg-warning-bg text-warning border-warning-border",
  error: "bg-error-bg text-error border-error-border",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: StatusTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold tracking-[0.01em]",
        TONE_CLASSES[tone],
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
        "inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-white px-2.5 py-1 text-xs font-medium text-foreground",
        className
      )}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Retirer"
          className="text-stone-400 hover:text-foreground cursor-pointer"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </span>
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
/* Divider & Card                                                             */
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

export function Card({
  elevated = false,
  className,
  children,
}: {
  elevated?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border-subtle bg-white p-6",
        elevated && "shadow-[0_4px_20px_rgba(18,33,38,0.06)]",
        className
      )}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tabs                                                                       */
/* -------------------------------------------------------------------------- */

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export function Tabs({
  items,
  activeId,
  onChange,
  className,
}: {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn("flex flex-wrap gap-6 border-b border-border-subtle", className)}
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
              "relative pb-3 text-sm transition-colors cursor-pointer",
              active ? "text-action-500 font-semibold" : "text-muted hover:text-foreground"
            )}
          >
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span className="ml-2 text-xs text-muted-soft">{item.count}</span>
            )}
            {active && (
              <span
                className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-action-500"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Modal & Drawer                                                             */
/* -------------------------------------------------------------------------- */

export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-lg rounded-xl border border-border-subtle bg-white shadow-[0_24px_60px_rgba(18,33,38,0.2)]">
        <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
          <h3 className="font-display text-lg font-bold text-foreground">{title}</h3>
          <IconButton label="Fermer la fenêtre" variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
        <div className="px-6 py-5 text-sm text-muted leading-relaxed">{children}</div>
        {footer && (
          <div className="flex justify-end gap-3 border-t border-border-subtle bg-surface px-6 py-4 rounded-b-xl">
            {footer}
          </div>
        )}
      </div>
    </div>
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
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-navy-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-[0_24px_60px_rgba(18,33,38,0.2)]">
        <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
          <h3 className="font-display text-lg font-bold text-foreground">{title}</h3>
          <IconButton label="Fermer le panneau" variant="ghost" size="sm" onClick={onClose}>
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
/* Feedback States: Toast, Empty, Loading, Skeleton, Error                    */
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
        "flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-[0_10px_28px_rgba(18,33,38,0.08)]",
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

export function EmptyState({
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
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center">
      {icon && <div className="mb-4 text-action-500">{icon}</div>}
      <h3 className="font-display text-xl font-bold text-foreground">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-muted leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = "Chargement en cours…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 py-10 text-sm font-medium text-muted"
    >
      <Loader2 className="h-4 w-4 animate-spin text-action-500" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("skeleton-shimmer rounded-md", className)}
    />
  );
}

export function ErrorState({
  title = "Une erreur est survenue",
  description,
  action,
}: {
  title?: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-error-border bg-error-bg px-6 py-5 text-error"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-1 text-sm opacity-90">{description}</p>
          {action && <div className="mt-4">{action}</div>}
        </div>
      </div>
    </div>
  );
}
