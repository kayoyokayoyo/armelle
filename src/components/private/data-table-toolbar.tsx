"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { inputClass, selectClass, tableRowClass } from "@/components/private/ui";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: string;
}

export interface DataTableFilterConfig {
  key: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  placeholder?: string;
}

export function DataTableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Rechercher…",
  filters = [],
  resultCount,
  resultLabel = "résultat",
  onReset,
  className,
}: {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filters?: DataTableFilterConfig[];
  resultCount?: number;
  resultLabel?: string;
  onReset?: () => void;
  className?: string;
}) {
  const hasActiveFilters =
    searchValue.trim().length > 0 || filters.some((f) => f.value !== "");

  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-b border-border-subtle bg-white p-4 sm:px-6 sm:py-4",
        className
      )}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-soft"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className={`${inputClass} pl-10 pr-9`}
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Effacer la recherche"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-soft transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {filters.length > 0 && (
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row sm:items-center sm:gap-2.5">
            {filters.map((filter) => (
              <select
                key={filter.key}
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
                aria-label={filter.label}
                className={cn(selectClass, "min-h-[40px] w-full px-3 text-xs sm:min-h-[44px] sm:w-48 sm:px-4 sm:text-sm")}
              >
                {filter.placeholder && (
                  <option value="">{filter.placeholder}</option>
                )}
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ))}
          </div>
        )}

        {hasActiveFilters && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="btn-secondary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        )}
      </div>

      {typeof resultCount === "number" && (
        <p className="text-xs font-medium text-[#64748B]">
          {resultCount} {resultLabel}
          {resultCount > 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}

export function ClickableTableRow({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const router = useRouter();

  function handleClick(e: React.MouseEvent<HTMLTableRowElement>) {
    const target = e.target as HTMLElement | null;
    if (target?.closest("a, button, input, select, textarea, label")) {
      return;
    }
    router.push(href);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTableRowElement>) {
    const target = e.target as HTMLElement | null;
    if (target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      router.push(href);
    }
  }

  return (
    <tr
      tabIndex={0}
      role="link"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        tableRowClass,
        "cursor-pointer focus:outline-none focus-visible:bg-[#EDF4FB]",
        className
      )}
    >
      {children}
    </tr>
  );
}
