import * as React from "react";
import { cn } from "@/lib/utils";
import type { StatusTone } from "../tokens/semantic";

/* -------------------------------------------------------------------------- */
/* StatCard — rounded-[20px] Landry Net × palette KMA Légal                   */
/* -------------------------------------------------------------------------- */

export function StatCard({
  label,
  value,
  meta,
  className,
}: {
  label: string;
  value: string | number;
  meta?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-border-subtle bg-white p-5 shadow-[var(--shadow-sm)]",
        className
      )}
    >
      <p className="text-xs font-medium text-muted-soft">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold text-foreground">{value}</p>
      {meta && <p className="mt-1 truncate text-xs text-muted-soft">{meta}</p>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ProgressBar                                                                */
/* -------------------------------------------------------------------------- */

export function ProgressBar({
  value,
  label,
  className,
}: {
  value: number;
  label?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <div className="flex items-center justify-between text-xs text-muted">
          <span>{label}</span>
          <span className="font-semibold text-foreground">{clamped}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-surface-tint"
      >
        <div
          className="h-full rounded-full bg-action-500 transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* StatusIndicator                                                            */
/* -------------------------------------------------------------------------- */

const DOT_TONES: Record<StatusTone, string> = {
  neutral: "bg-muted-soft",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
};

export function StatusIndicator({
  tone = "neutral",
  label,
}: {
  tone?: StatusTone;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 text-xs text-foreground">
      <span
        className={cn("h-2 w-2 rounded-full", DOT_TONES[tone])}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Composable Table — forme exacte Landry Net × palette KMA Légal             */
/* -------------------------------------------------------------------------- */

export function Table({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-[var(--radius-lg)] border border-border-subtle bg-white shadow-[var(--shadow-sm)]",
        className
      )}
    >
      <table className="w-full border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ children }: { children: React.ReactNode }) {
  return (
    <thead className="border-b border-border-subtle bg-surface text-[11px] font-semibold uppercase tracking-wider text-muted">
      {children}
    </thead>
  );
}

export function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-border-subtle">{children}</tbody>;
}

export function TableRow({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <tr className={cn("transition-colors hover:bg-surface/60", className)}>
      {children}
    </tr>
  );
}

export function TableHead({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <th className={cn("px-5 py-3.5 font-semibold", className)}>{children}</th>;
}

export function TableCell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={cn("px-5 py-4 align-middle", className)}>{children}</td>;
}

/* -------------------------------------------------------------------------- */
/* DataTable                                                                  */
/* -------------------------------------------------------------------------- */

export interface DataTableColumn<T> {
  key: keyof T | string;
  header: string;
  align?: "left" | "right";
  render?: (row: T) => React.ReactNode;
}

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  emptyMessage = "Aucune donnée disponible.",
  className,
}: {
  columns: DataTableColumn<T>[];
  rows: T[];
  emptyMessage?: string;
  className?: string;
}) {
  return (
    <Table className={className}>
      <TableHeader>
        <tr>
          {columns.map((col) => (
            <TableHead
              key={String(col.key)}
              className={cn(col.align === "right" && "text-right")}
            >
              {col.header}
            </TableHead>
          ))}
        </tr>
      </TableHeader>
      <TableBody>
        {rows.length === 0 ? (
          <tr>
            <td
              colSpan={columns.length}
              className="px-5 py-10 text-center text-sm text-muted-soft"
            >
              {emptyMessage}
            </td>
          </tr>
        ) : (
          rows.map((row) => (
            <TableRow key={row.id}>
              {columns.map((col) => (
                <TableCell
                  key={String(col.key)}
                  className={cn(
                    "text-foreground",
                    col.align === "right" && "text-right"
                  )}
                >
                  {col.render
                    ? col.render(row)
                    : String(row[col.key as keyof T] ?? "—")}
                </TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}

/* -------------------------------------------------------------------------- */
/* Timeline & ActivityFeed                                                    */
/* -------------------------------------------------------------------------- */

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description?: string;
  tone?: StatusTone;
}

export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="relative space-y-6 border-l border-border-subtle pl-6">
      {events.map((event) => (
        <li key={event.id} className="relative">
          <span
            aria-hidden="true"
            className={cn(
              "absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white",
              DOT_TONES[event.tone ?? "neutral"]
            )}
          />
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-soft">
            {event.date}
          </p>
          <p className="mt-1 text-sm font-semibold text-foreground">{event.title}</p>
          {event.description && (
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {event.description}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

export function ActivityFeed({
  items,
}: {
  items: Array<{ id: string; actor: string; action: string; timestamp: string }>;
}) {
  return (
    <ul className="divide-y divide-border-subtle">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex items-start justify-between gap-4 py-3.5 text-sm"
        >
          <p className="text-muted">
            <span className="font-semibold text-foreground">{item.actor}</span>{" "}
            {item.action}
          </p>
          <time className="shrink-0 text-xs text-muted-soft">{item.timestamp}</time>
        </li>
      ))}
    </ul>
  );
}
