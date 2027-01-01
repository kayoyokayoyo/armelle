"use client";

import * as React from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* FieldWrapper / FormField — forme Landry Net × palette KMA Légal            */
/* -------------------------------------------------------------------------- */

const CONTROL_BASE =
  "w-full rounded-[var(--radius-md)] border bg-white px-4 py-2.5 text-sm text-foreground placeholder:text-muted-soft transition-colors focus:outline-none focus:ring-2 disabled:bg-surface disabled:text-muted-soft disabled:cursor-not-allowed";

const controlState = (hasError?: boolean) =>
  hasError
    ? "border-error-border focus:border-error focus:ring-error/15"
    : "border-border-subtle hover:border-border-strong focus:border-action-500 focus:ring-action-500/15";

function FieldWrapper({
  id,
  label,
  required,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-medium text-foreground"
        >
          {label}
          {required && <span className="ml-0.5 text-action-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-helper`} className="text-xs text-muted-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function FormField({
  id,
  label,
  required,
  helper,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  required?: boolean;
  helper?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <FieldWrapper
      id={id}
      label={label}
      required={required}
      hint={helper}
      error={error}
      className={className}
    >
      {children}
    </FieldWrapper>
  );
}

/* -------------------------------------------------------------------------- */
/* Input, Textarea, Select — rounded-[14px] Landry Net × palette KMA Légal    */
/* -------------------------------------------------------------------------- */

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ id, label, hint, error, hasError, required, className, ...props }, ref) => {
    const autoId = React.useId();
    const fieldId = id ?? autoId;
    const isError = Boolean(error || hasError);

    const inputEl = (
      <input
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={isError || undefined}
        className={cn(CONTROL_BASE, "min-h-[44px]", controlState(isError), className)}
        {...props}
      />
    );

    if (label || hint || error) {
      return (
        <FieldWrapper
          id={fieldId}
          label={label}
          required={required}
          hint={hint}
          error={error}
        >
          {inputEl}
        </FieldWrapper>
      );
    }

    return inputEl;
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ id, label, hint, error, hasError, required, className, ...props }, ref) => {
    const autoId = React.useId();
    const fieldId = id ?? autoId;
    const isError = Boolean(error || hasError);

    const el = (
      <textarea
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={isError || undefined}
        className={cn(
          CONTROL_BASE,
          "min-h-[112px] py-3 resize-y",
          controlState(isError),
          className
        )}
        {...props}
      />
    );

    if (label || hint || error) {
      return (
        <FieldWrapper
          id={fieldId}
          label={label}
          required={required}
          hint={hint}
          error={error}
        >
          {el}
        </FieldWrapper>
      );
    }

    return el;
  }
);
Textarea.displayName = "Textarea";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  hasError?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    { id, label, hint, error, hasError, required, className, children, ...props },
    ref
  ) => {
    const autoId = React.useId();
    const fieldId = id ?? autoId;
    const isError = Boolean(error || hasError);

    const el = (
      <select
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={isError || undefined}
        className={cn(CONTROL_BASE, "min-h-[44px]", controlState(isError), className)}
        {...props}
      >
        {children}
      </select>
    );

    if (label || hint || error) {
      return (
        <FieldWrapper
          id={fieldId}
          label={label}
          required={required}
          hint={hint}
          error={error}
        >
          {el}
        </FieldWrapper>
      );
    }

    return el;
  }
);
Select.displayName = "Select";

/* -------------------------------------------------------------------------- */
/* Checkbox & Switch                                                          */
/* -------------------------------------------------------------------------- */

export function Checkbox({
  id,
  label,
  checked,
  onChange,
  disabled,
  className,
}: {
  id: string;
  label: React.ReactNode;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex items-start gap-3 text-sm text-muted cursor-pointer",
        disabled && "opacity-55 cursor-not-allowed",
        className
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="mt-1 h-4 w-4 rounded accent-action-500"
      />
      <span className="leading-relaxed">{label}</span>
    </label>
  );
}

export function Switch({
  id,
  label,
  checked,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="text-sm text-foreground cursor-pointer">
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-50",
          checked
            ? "border-action-500 bg-action-500"
            : "border-border-strong bg-surface-tint"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform",
            checked ? "translate-x-6" : "translate-x-1"
          )}
        />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* FileUpload zone                                                            */
/* -------------------------------------------------------------------------- */

export function FileUploadZone({
  label = "Déposer un document",
  hint = "Formats autorisés selon les règles de l'espace sécurisé.",
  onFilesSelected,
}: {
  label?: string;
  hint?: string;
  onFilesSelected?: (files: FileList | null) => void;
}) {
  return (
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-surface/60 px-6 py-8 text-center transition-colors hover:border-action-500 hover:bg-action-100/50">
      <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-border-subtle bg-white text-action-500 shadow-[var(--shadow-sm)]">
        <Upload className="h-5 w-5" aria-hidden="true" />
      </div>
      <span className="mt-3 text-xs font-semibold text-foreground">{label}</span>
      <span className="mt-1 text-xs text-muted-soft">{hint}</span>
      <input
        type="file"
        className="sr-only"
        onChange={(e) => onFilesSelected?.(e.target.files)}
      />
    </label>
  );
}
