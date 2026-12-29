import * as React from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StatusTone } from "../tokens/semantic";

/* -------------------------------------------------------------------------- */
/* Button                                                                     */
/* -------------------------------------------------------------------------- */

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-navy-900 text-ivory-50 border border-navy-900 hover:bg-navy-800 active:bg-navy-950",
  secondary:
    "bg-ivory-200 text-navy-950 border border-ivory-300 hover:bg-ivory-300/70",
  outline:
    "bg-transparent text-navy-950 border border-navy-950/25 hover:border-navy-950 hover:bg-navy-950/4",
  ghost:
    "bg-transparent text-navy-900 border border-transparent hover:bg-navy-950/6",
  danger:
    "bg-error text-white border border-error hover:opacity-90",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[0.6875rem] tracking-[0.14em]",
  md: "h-11 px-6 text-[0.75rem] tracking-[0.16em]",
  lg: "h-12 px-8 text-[0.75rem] tracking-[0.18em]",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[2px] font-sans font-medium uppercase whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-gold-500 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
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
        "inline-flex items-center justify-center rounded-[2px] transition-colors cursor-pointer disabled:opacity-50",
        size === "sm" ? "h-8 w-8" : "h-10 w-10",
        variant === "primary" && "bg-navy-900 text-ivory-50 hover:bg-navy-800",
        variant === "outline" &&
          "border border-navy-950/20 text-navy-950 hover:border-navy-950 hover:bg-navy-950/4",
        variant === "ghost" && "text-stone-600 hover:bg-navy-950/6 hover:text-navy-950",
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
  neutral: "bg-ivory-200/80 text-stone-700 border-stone-300",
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
        "inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-0.5 text-[0.6875rem] font-medium uppercase tracking-[0.12em]",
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
        "inline-flex items-center gap-1.5 rounded-[2px] border border-navy-950/15 bg-white px-2.5 py-1 text-xs text-navy-900",
        className
      )}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Retirer"
          className="text-stone-400 hover:text-navy-950 cursor-pointer"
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
        "inline-flex shrink-0 items-center justify-center rounded-full font-serif font-medium uppercase select-none",
        size === "sm" && "h-8 w-8 text-xs",
        size === "md" && "h-10 w-10 text-sm",
        size === "lg" && "h-12 w-12 text-base",
        tone === "navy" && "bg-navy-900 text-ivory-50",
        tone === "ivory" && "bg-ivory-200 text-navy-950 border border-navy-950/15",
        tone === "gold" && "bg-gold-200 text-navy-950 border border-gold-400/50",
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
        tone === "light" ? "bg-ivory-50/18" : "bg-navy-950/12",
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
        "rounded-[4px] border border-navy-950/12 bg-white p-6",
        elevated && "shadow-[0_4px_16px_rgba(11,20,36,0.06)]",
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
      className={cn(
        "flex flex-wrap gap-6 border-b border-navy-950/12",
        className
      )}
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
              "relative pb-3 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer",
              active ? "text-navy-950 font-medium" : "text-stone-500 hover:text-navy-900"
            )}
          >
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span className="ml-2 text-[0.6875rem] text-stone-400">
                {item.count}
              </span>
            )}
            {active && (
              <span
                className="absolute inset-x-0 bottom-0 h-[2px] bg-navy-950"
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-lg rounded-[4px] border border-navy-950/15 bg-white shadow-[0_20px_48px_rgba(11,20,36,0.18)]">
        <div className="flex items-center justify-between border-b border-navy-950/10 px-6 py-4">
          <h3 className="font-display text-2xl text-navy-950">{title}</h3>
          <IconButton label="Fermer la fenêtre" variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
        <div className="px-6 py-5 text-sm text-stone-700 leading-relaxed">{children}</div>
        {footer && (
          <div className="flex justify-end gap-3 border-t border-navy-950/10 bg-ivory-50 px-6 py-4">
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
      className="fixed inset-0 z-50 flex justify-end bg-navy-950/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-[0_20px_48px_rgba(11,20,36,0.18)]">
        <div className="flex items-center justify-between border-b border-navy-950/10 px-6 py-4">
          <h3 className="font-display text-2xl text-navy-950">{title}</h3>
          <IconButton label="Fermer le panneau" variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 text-sm text-stone-700">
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
        "flex items-start gap-3 rounded-[4px] border px-4 py-3 text-sm shadow-[0_10px_28px_rgba(11,20,36,0.08)]",
        TONE_CLASSES[tone],
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-medium">{title}</p>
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
    <div className="flex flex-col items-center justify-center rounded-[4px] border border-dashed border-navy-950/20 bg-ivory-50 px-6 py-14 text-center">
      {icon && <div className="mb-4 text-gold-600">{icon}</div>}
      <h3 className="font-display text-2xl text-navy-950">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-stone-600 leading-relaxed">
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
      className="flex items-center justify-center gap-3 py-10 text-xs uppercase tracking-[0.16em] text-stone-600"
    >
      <Loader2 className="h-4 w-4 animate-spin text-gold-600" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-[2px] bg-ivory-200", className)}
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
      className="rounded-[4px] border border-error-border bg-error-bg px-6 py-5 text-error"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-medium">{title}</p>
          <p className="mt-1 text-sm opacity-90">{description}</p>
          {action && <div className="mt-4">{action}</div>}
        </div>
      </div>
    </div>
  );
}
