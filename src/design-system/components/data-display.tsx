import * as React from "react";
import { cn } from "@/lib/utils";
import type { StatusTone } from "../tokens/semantic";

/* -------------------------------------------------------------------------- */
/* StatCard                                                                   */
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
        "rounded-[4px] border border-navy-950/12 bg-white p-5",
        className
      )}
    >
      <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-stone-500">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl text-navy-950">{value}</p>
      {meta && <p className="mt-1 text-xs text-stone-600">{meta}</p>}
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
        <div className="flex items-center justify-between text-xs text-stone-600">
          <span>{label}</span>
          <span className="font-medium text-navy-950">{clamped}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1.5 w-full overflow-hidden rounded-full bg-ivory-200"
      >
        <div
          className="h-full bg-navy-900 transition-all duration-300"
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
  neutral: "bg-stone-400",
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
    <span className="inline-flex items-center gap-2 text-xs text-navy-900">
      <span className={cn("h-2 w-2 rounded-full", DOT_TONES[tone])} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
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
    <div
      className={cn(
        "overflow-x-auto rounded-[4px] border border-navy-950/12 bg-white",
        className
      )}
    >
      <table className="w-full min-w-[600px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-navy-950/12 bg-ivory-50">
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className={cn(
                  "px-5 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-stone-600",
                  col.align === "right" && "text-right"
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-navy-950/8">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-10 text-center text-sm text-stone-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={row.id}
                className="transition-colors hover:bg-ivory-50/70"
              >
                {columns.map((col) => (
                  <td
                    key={String(col.key)}
                    className={cn(
                      "px-5 py-4 text-navy-950",
                      col.align === "right" && "text-right"
                    )}
                  >
                    {col.render
                      ? col.render(row)
                      : String(row[col.key as keyof T] ?? "—")}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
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
    <ol className="relative space-y-6 border-l border-navy-950/15 pl-6">
      {events.map((event) => (
        <li key={event.id} className="relative">
          <span
            aria-hidden="true"
            className={cn(
              "absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white",
              DOT_TONES[event.tone ?? "neutral"]
            )}
          />
          <p className="text-[0.6875rem] uppercase tracking-[0.14em] text-stone-500">
            {event.date}
          </p>
          <p className="mt-1 text-sm font-medium text-navy-950">{event.title}</p>
          {event.description && (
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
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
    <ul className="divide-y divide-navy-950/10">
      {items.map((item) => (
        <li key={item.id} className="flex items-start justify-between gap-4 py-3.5 text-sm">
          <p className="text-stone-700">
            <span className="font-medium text-navy-950">{item.actor}</span>{" "}
            {item.action}
          </p>
          <time className="shrink-0 text-xs text-stone-500">{item.timestamp}</time>
        </li>
      ))}
    </ul>
  );
}
