import * as React from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* FormField Wrapper                                                          */
/* -------------------------------------------------------------------------- */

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
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={id}
        className="block text-xs font-medium uppercase tracking-[0.14em] text-navy-900"
      >
        {label}
        {required && <span className="ml-1 text-gold-600">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-error">
          {error}
        </p>
      ) : helper ? (
        <p id={`${id}-helper`} className="text-xs text-stone-500">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

const INPUT_BASE =
  "w-full rounded-[2px] border border-navy-950/18 bg-white px-3.5 text-sm text-navy-950 placeholder:text-stone-400 transition-colors focus:border-navy-950 focus:outline-none disabled:bg-ivory-100 disabled:text-stone-400";

/* -------------------------------------------------------------------------- */
/* Input, Textarea, Select                                                    */
/* -------------------------------------------------------------------------- */

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError, ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        INPUT_BASE,
        "h-11",
        hasError && "border-error focus:border-error",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError, ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        INPUT_BASE,
        "py-3 min-h-[112px] resize-y",
        hasError && "border-error focus:border-error",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, hasError, children, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        INPUT_BASE,
        "h-11",
        hasError && "border-error focus:border-error",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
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
        "flex items-start gap-3 text-sm text-stone-700 cursor-pointer",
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
        className="mt-1 h-4 w-4 accent-navy-900"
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
      <label htmlFor={id} className="text-sm text-navy-900 cursor-pointer">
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
          checked ? "border-navy-900 bg-navy-900" : "border-stone-300 bg-ivory-200"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 rounded-full bg-white transition-transform",
            checked ? "translate-x-6" : "translate-x-1"
          )}
        />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* FileUpload zone (for private space foundation)                             */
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
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-[4px] border border-dashed border-navy-950/25 bg-ivory-50 px-6 py-8 text-center transition-colors hover:border-navy-950/50 hover:bg-ivory-100/70">
      <Upload className="h-5 w-5 text-gold-600" aria-hidden="true" />
      <span className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-navy-950">
        {label}
      </span>
      <span className="mt-1 text-xs text-stone-500">{hint}</span>
      <input
        type="file"
        className="sr-only"
        onChange={(e) => onFilesSelected?.(e.target.files)}
      />
    </label>
  );
}
