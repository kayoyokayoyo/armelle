"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  FilePlus2,
  FolderPlus,
  Newspaper,
  UserPlus,
} from "lucide-react";
import { ClickableTableRow } from "@/components/private/data-table-toolbar";
import {
  EmptyBlock,
  Panel,
  ProgressBar,
  StatusBadge,
  UnderlineTabs,
  tableHeadClass,
} from "@/components/private/ui";
import { cn } from "@/lib/utils";
import { CASE_STATUS_LABELS, type CaseStatusValue } from "@/types/private";

export interface DashboardCaseRow {
  id: string;
  reference: string;
  title: string;
  status: CaseStatusValue;
  updated_at: string;
  client_name: string;
  domain_name: string | null;
}

const STATUS_PROGRESS: Record<CaseStatusValue, number> = {
  draft: 10,
  open: 25,
  in_progress: 60,
  awaiting_client: 45,
  awaiting_third_party: 70,
  on_hold: 35,
  closed: 100,
  archived: 100,
};

const ACTIVE_STATUSES: CaseStatusValue[] = ["open", "in_progress"];
const WAITING_STATUSES: CaseStatusValue[] = [
  "awaiting_client",
  "awaiting_third_party",
  "on_hold",
];

/**
 * Synthèse des dossiers — vue duale responsive façon Landry Net :
 * cartes légères sur mobile (< 768px), tableau aéré sur desktop (>= 768px).
 */
export function CasesSummaryTabsTable({
  cases,
}: {
  cases: DashboardCaseRow[];
}) {
  const [tab, setTab] = React.useState<"active" | "waiting" | "all">("active");

  const counts = React.useMemo(
    () => ({
      active: cases.filter((c) => ACTIVE_STATUSES.includes(c.status)).length,
      waiting: cases.filter((c) => WAITING_STATUSES.includes(c.status)).length,
      all: cases.length,
    }),
    [cases]
  );

  const filtered = React.useMemo(() => {
    const list =
      tab === "active"
        ? cases.filter((c) => ACTIVE_STATUSES.includes(c.status))
        : tab === "waiting"
        ? cases.filter((c) => WAITING_STATUSES.includes(c.status))
        : cases;
    return list.slice(0, 6);
  }, [cases, tab]);

  return (
    <Panel
      title="Synthèse des dossiers"
      action={
        <Link
          href="/espace-avocat/dossiers"
          className="text-xs font-semibold text-action-500 hover:underline"
        >
          Tout voir
        </Link>
      }
      contentClassName="p-0 sm:p-0"
    >
      <div className="px-5 py-4 sm:px-6">
        <UnderlineTabs
          activeKey={tab}
          onChange={setTab}
          tabs={[
            { key: "active", label: "En cours", count: counts.active },
            { key: "waiting", label: "En attente", count: counts.waiting },
            { key: "all", label: "Tous", count: counts.all },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="px-5 pb-6 sm:px-6">
          <EmptyBlock
            title="Aucun dossier dans cette vue"
            action={
              <Link href="/espace-avocat/dossiers" className="btn-primary">
                Gérer les dossiers
              </Link>
            }
          />
        </div>
      ) : (
        <>
          {/* Vue cartes mobiles (< 768px) — épurée façon Landry Net */}
          <div className="divide-y divide-border-subtle border-t border-border-subtle md:hidden">
            {filtered.map((c) => {
              const meta = CASE_STATUS_LABELS[c.status];
              return (
                <Link
                  key={c.id}
                  href={`/espace-avocat/dossiers/${c.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors active:bg-surface/80 hover:bg-surface/60"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {c.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-soft">
                      <span className="font-mono font-medium text-action-500">
                        {c.reference}
                      </span>
                      {" · "}
                      {c.client_name}
                    </p>
                  </div>
                  <StatusBadge label={meta.label} tone={meta.tone} />
                </Link>
              );
            })}
          </div>

          {/* Vue tableau desktop (>= 768px) */}
          <div className="hidden overflow-x-auto border-t border-border-subtle bg-white md:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead className={tableHeadClass}>
                <tr>
                  <th className="w-[34%] py-3.5 pl-6 pr-3 whitespace-nowrap">
                    Dossier
                  </th>
                  <th className="w-[18%] px-3 py-3.5 whitespace-nowrap">
                    Référence
                  </th>
                  <th className="w-[18%] px-3 py-3.5 whitespace-nowrap">
                    Progression
                  </th>
                  <th className="w-[18%] py-3.5 pl-3 pr-6 text-right whitespace-nowrap">
                    Statut
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const meta = CASE_STATUS_LABELS[c.status];
                  const progress = STATUS_PROGRESS[c.status] ?? 25;
                  const tone =
                    c.status === "closed"
                      ? "success"
                      : c.status === "awaiting_client" ||
                        c.status === "awaiting_third_party" ||
                        c.status === "on_hold"
                      ? "warning"
                      : "info";

                  return (
                    <ClickableTableRow
                      key={c.id}
                      href={`/espace-avocat/dossiers/${c.id}`}
                    >
                      <td className="py-4 pl-6 pr-3 align-middle">
                        <Link
                          href={`/espace-avocat/dossiers/${c.id}`}
                          title={c.title}
                          className="block truncate font-semibold text-foreground transition-colors hover:text-action-500"
                        >
                          {c.title}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-muted-soft">
                          {c.client_name}
                          {c.domain_name ? ` · ${c.domain_name}` : ""}
                        </p>
                      </td>
                      <td className="px-3 py-4 align-middle font-mono text-xs font-semibold text-action-500">
                        <span title={c.reference} className="block truncate">
                          {c.reference}
                        </span>
                      </td>
                      <td className="px-3 py-4 align-middle whitespace-nowrap">
                        <ProgressBar value={progress} tone={tone} />
                      </td>
                      <td className="py-4 pl-3 pr-6 text-right align-middle whitespace-nowrap">
                        <StatusBadge label={meta.label} tone={meta.tone} />
                      </td>
                    </ClickableTableRow>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Panel>
  );
}

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export function DonutBreakdown({
  title,
  description,
  segments,
  totalLabel = "Total",
}: {
  title: string;
  description?: string;
  segments: DonutSegment[];
  totalLabel?: string;
}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = 56;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;
  const gap = total > 0 ? 3.5 : 0;

  let cumulative = 0;
  const nonZero = segments.filter((s) => s.value > 0);

  return (
    <Panel title={title} description={description}>
      <div className="flex flex-col items-center gap-5">
        <div className="relative h-36 w-36 shrink-0">
          <svg
            viewBox="0 0 150 150"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={title}
          >
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke="#ECF1F6"
              strokeWidth={strokeWidth}
            />
            {total > 0 &&
              nonZero.map((seg) => {
                const rawLen = (seg.value / total) * circumference;
                const segLen = Math.max(0, rawLen - (nonZero.length > 1 ? gap : 0));
                const dashOffset = -cumulative;
                cumulative += rawLen;
                return (
                  <circle
                    key={seg.label}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${segLen} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="butt"
                  />
                );
              })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-2xl font-bold leading-none text-foreground">
              {total}
            </span>
            <span className="mt-1 text-[11px] font-medium text-muted-soft">
              {totalLabel}
            </span>
          </div>
        </div>

        <ul className="w-full space-y-2.5">
          {segments.map((seg) => (
            <li
              key={seg.label}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <span className="flex min-w-0 items-center gap-2 text-muted">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                  aria-hidden="true"
                />
                <span className="truncate">{seg.label}</span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums text-foreground">
                {seg.value}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

/**
 * Actions rapides épurées façon Landry Net :
 * rangée horizontale fluide de boutons pill (pas de tuiles multicolores).
 */
export function QuickActionsGrid() {
  const actions = [
    {
      label: "Nouveau dossier",
      href: "/espace-avocat/dossiers?nouveau=1",
      icon: FolderPlus,
      primary: true,
    },
    {
      label: "Nouveau client",
      href: "/espace-avocat/clients?nouveau=1",
      icon: UserPlus,
      primary: false,
    },
    {
      label: "Rendez-vous",
      href: "/espace-avocat/agenda",
      icon: CalendarPlus,
      primary: false,
    },
    {
      label: "Documents",
      href: "/espace-avocat/documents",
      icon: FilePlus2,
      primary: false,
    },
    {
      label: "Actualité",
      href: "/espace-avocat/actualites/nouveau",
      icon: Newspaper,
      primary: false,
    },
  ];

  return (
    <section className="rounded-[var(--radius-lg)] border border-border-subtle bg-white p-5 shadow-[var(--shadow-sm)] sm:p-6">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-soft">
        Actions rapides
      </h2>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {actions.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-all duration-200 active:scale-[0.98] whitespace-nowrap",
                item.primary
                  ? "bg-action-500 text-white shadow-[var(--shadow-primary)] hover:bg-action-600"
                  : "border border-border-strong bg-white text-foreground hover:border-action-500 hover:bg-surface hover:text-action-500"
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export interface SummaryListItem {
  label: string;
  count: number;
  href: string;
  tone: "info" | "success" | "warning" | "error";
  icon: React.ReactNode;
}

export function SummaryListCard({
  title,
  items,
}: {
  title: string;
  items: SummaryListItem[];
}) {
  return (
    <Panel title={title} contentClassName="p-0 sm:p-0">
      <div className="divide-y divide-border-subtle">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface/60 sm:px-6"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="shrink-0 text-action-500">{item.icon}</span>
              <span className="truncate text-sm font-medium text-foreground">
                {item.label}
              </span>
            </span>
            <span className="inline-flex min-w-[1.6rem] shrink-0 items-center justify-center rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
              {item.count}
            </span>
          </Link>
        ))}
      </div>
    </Panel>
  );
}

export function ViewAllLink({ href, label = "Tout voir" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-xs font-semibold text-action-500 hover:underline"
    >
      <span>{label}</span>
      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  );
}
