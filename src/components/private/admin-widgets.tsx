"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  CheckSquare,
  FilePlus2,
  FolderPlus,
  Newspaper,
  UserPlus,
} from "lucide-react";
import {
  ClickableTableRow,
} from "@/components/private/data-table-toolbar";
import {
  EmptyBlock,
  Panel,
  ProgressBar,
  StatusBadge,
  UnderlineTabs,
  formatDateFr,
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
          className="link-arrow text-xs"
        >
          <span>Tout voir</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
      contentClassName="p-0 sm:p-0"
    >
      <div className="px-5 pt-4 sm:px-6">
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
        <div className="p-6">
          <EmptyBlock
            title="Aucun dossier dans cette vue"
            description="Sélectionnez un autre onglet ou ouvrez un nouveau dossier."
            action={
              <Link href="/espace-avocat/dossiers" className="btn-primary">
                Gérer les dossiers
              </Link>
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto bg-white">
          <table className="w-full table-fixed text-left text-sm">
            <thead className={tableHeadClass}>
              <tr>
                <th className="w-[29%] py-3 pl-5 pr-2 whitespace-nowrap sm:pl-6">
                  Dossier
                </th>
                <th className="w-[18%] px-2 py-3 whitespace-nowrap">
                  Référence
                </th>
                <th className="hidden w-[18%] px-2 py-3 whitespace-nowrap md:table-cell">
                  Client
                </th>
                <th className="w-[17%] px-2 py-3 whitespace-nowrap">
                  Progression
                </th>
                <th className="w-[18%] py-3 pl-2 pr-5 text-right whitespace-nowrap sm:pr-6">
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
                    <td className="py-3.5 pl-5 pr-2 align-middle sm:pl-6">
                      <Link
                        href={`/espace-avocat/dossiers/${c.id}`}
                        title={c.title}
                        className="block truncate font-semibold text-[#18293A] transition-colors hover:text-[#2E68A6]"
                      >
                        {c.title}
                      </Link>
                      <p className="truncate text-[0.72rem] text-[#64748B]">
                        {c.domain_name ? `${c.domain_name} · ` : ""}
                        {formatDateFr(c.updated_at)}
                      </p>
                    </td>
                    <td className="px-2 py-3.5 align-middle font-mono text-xs font-semibold text-[#2E68A6]">
                      <span title={c.reference} className="block truncate">
                        {c.reference}
                      </span>
                    </td>
                    <td className="hidden px-2 py-3.5 align-middle text-xs font-medium text-[#4A5A6B] md:table-cell">
                      <span title={c.client_name} className="block truncate">
                        {c.client_name}
                      </span>
                    </td>
                    <td className="px-2 py-3.5 align-middle whitespace-nowrap">
                      <ProgressBar value={progress} tone={tone} />
                    </td>
                    <td className="py-3.5 pl-2 pr-5 text-right align-middle whitespace-nowrap sm:pr-6">
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </td>
                  </ClickableTableRow>
                );
              })}
            </tbody>
          </table>
        </div>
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
        <div className="relative h-40 w-40 shrink-0">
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
            <span className="mt-1 text-[0.68rem] font-medium text-muted-soft">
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
                  className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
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

export function QuickActionsGrid() {
  const actions = [
    {
      label: "Client",
      href: "/espace-avocat/clients?nouveau=1",
      icon: UserPlus,
      tint: "bg-[#EDF4FB] text-[#1E5693] border-[#C7DDF2] hover:border-[#2E68A6]",
    },
    {
      label: "Dossier",
      href: "/espace-avocat/dossiers?nouveau=1",
      icon: FolderPlus,
      tint: "bg-[#ECFDF5] text-[#0F7652] border-[#A7E8CB] hover:border-[#0F7652]",
    },
    {
      label: "Rendez-vous",
      href: "/espace-avocat/agenda",
      icon: CalendarPlus,
      tint: "bg-[#FEF7EA] text-[#9A5B13] border-[#F2D199] hover:border-[#C27820]",
    },
    {
      label: "Document",
      href: "/espace-avocat/documents",
      icon: FilePlus2,
      tint: "bg-[#F8FAFC] text-[#18293A] border-[#E4EAF1] hover:border-[#94A3B8]",
    },
    {
      label: "Tâche",
      href: "/espace-avocat/taches",
      icon: CheckSquare,
      tint: "bg-[#FEF0F0] text-[#B42318] border-[#F2BFC0] hover:border-[#B42318]",
    },
    {
      label: "Article",
      href: "/espace-avocat/actualites/nouveau",
      icon: Newspaper,
      tint: "bg-[#EDF4FB] text-[#1E5693] border-[#C7DDF2] hover:border-[#2E68A6]",
    },
  ];

  return (
    <Panel title="Actions rapides">
      <div className="grid grid-cols-3 gap-2.5">
        {actions.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-2 rounded-xl border px-3 py-3.5 text-center transition-all duration-150 hover:-translate-y-0.5 hover:shadow-xs",
                item.tint
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span className="text-[0.72rem] font-semibold leading-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </Panel>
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
  const toneStyles: Record<SummaryListItem["tone"], string> = {
    info: "bg-info-bg/75 border-info-border text-action-600 hover:border-action-400",
    success: "bg-success-bg/75 border-success-border text-success hover:border-success",
    warning: "bg-warning-bg/85 border-warning-border text-warning hover:border-warning",
    error: "bg-error-bg/75 border-error-border text-error hover:border-error",
  };

  return (
    <Panel title={title}>
      <div className="space-y-2.5">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5",
              toneStyles[item.tone]
            )}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="shrink-0">{item.icon}</span>
              <span className="truncate text-xs font-semibold text-foreground">
                {item.label}
              </span>
            </span>
            <span className="inline-flex min-w-[1.6rem] shrink-0 items-center justify-center rounded-full bg-white px-2 py-0.5 text-xs font-bold tabular-nums text-foreground shadow-2xs">
              {item.count}
            </span>
          </Link>
        ))}
      </div>
    </Panel>
  );
}
