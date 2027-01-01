"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Trash2, X } from "lucide-react";
import { LoadingButton } from "@/components/ui/loading";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*                                 AppModal                                   */
/* -------------------------------------------------------------------------- */

export interface AppModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
  className?: string;
}

const MODAL_SIZES = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-xl",
  xl: "max-w-2xl",
} as const;

export function AppModal({
  open,
  onClose,
  title,
  description,
  size = "lg",
  children,
  className,
}: AppModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy-950/50 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border-subtle bg-white shadow-[var(--shadow-md)]",
              MODAL_SIZES[size],
              className
            )}
          >
            {(title || description) && (
              <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border-subtle px-6 py-4">
                <div className="min-w-0">
                  {title && (
                    <h2 className="font-display text-lg font-bold text-foreground">
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p className="mt-0.5 text-xs text-muted">
                      {description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-soft transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            <div className="overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/*                               SuccessModal                                 */
/* -------------------------------------------------------------------------- */

export interface SuccessModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  confirmLabel?: string;
  onConfirm?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export function SuccessModal({
  open,
  onClose,
  title = "Opération réussie",
  message,
  confirmLabel = "Compris",
  onConfirm,
  secondaryLabel,
  onSecondary,
}: SuccessModalProps) {
  return (
    <AppModal open={open} onClose={onClose} size="sm">
      <div className="flex flex-col items-center text-center py-2">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#b7dccb] bg-[#eef7f3] text-[#1b6b4b]">
          <CheckCircle2 className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
        </div>
        <h2 className="font-display text-xl font-bold text-navy-950">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{message}</p>
        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
          {secondaryLabel && onSecondary && (
            <button
              type="button"
              onClick={onSecondary}
              className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-border-strong bg-white px-5 text-sm font-medium text-foreground transition-colors hover:border-action-500 hover:bg-surface cursor-pointer"
            >
              {secondaryLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (onConfirm) {
                onConfirm();
              } else {
                onClose();
              }
            }}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-success px-6 text-sm font-medium text-white shadow-[var(--shadow-sm)] transition-opacity hover:opacity-90 cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </AppModal>
  );
}

/* -------------------------------------------------------------------------- */
/*                            ConfirmDeleteModal                              */
/* -------------------------------------------------------------------------- */

export interface ConfirmDeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  loading?: boolean;
  title?: string;
  description?: string;
  itemName?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  loading = false,
  title = "Confirmer la suppression",
  description = "Cette action est définitive et ne peut pas être annulée.",
  itemName,
  confirmLabel = "Supprimer",
  cancelLabel = "Annuler",
}: ConfirmDeleteModalProps) {
  return (
    <AppModal open={open} onClose={loading ? () => {} : onClose} size="sm">
      <div className="flex flex-col items-center text-center py-2">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#ecc1c1] bg-[#fdf0f0] text-[#a12626]">
          <Trash2 className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
        </div>
        <h2 className="font-display text-xl font-bold text-navy-950">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {description}
        </p>
        {itemName && (
          <p className="mt-3 w-full truncate rounded-[var(--radius-md)] border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-foreground">
            {itemName}
          </p>
        )}
        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-border-strong bg-white px-5 text-sm font-medium text-foreground transition-colors hover:border-action-500 hover:bg-surface disabled:opacity-50 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <LoadingButton
            type="button"
            variant="danger"
            loading={loading}
            loadingText="Suppression..."
            onClick={onConfirm}
          >
            {confirmLabel}
          </LoadingButton>
        </div>
      </div>
    </AppModal>
  );
}
