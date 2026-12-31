"use client";

import * as React from "react";
import Link from "next/link";
import { FolderKanban } from "lucide-react";
import {
  ClickableTableRow,
  DataTableToolbar,
} from "@/components/private/data-table-toolbar";
import {
  EmptyBlock,
  Panel,
  StatusBadge,
  formatDateFr,
  tableHeadClass,
} from "@/components/private/ui";
import {
  CASE_STATUS_LABELS,
  PRIORITY_LABELS,
  type CasePriority,
  type CaseStatusValue,
} from "@/types/private";

export interface CaseListRow {
  id: string;
  reference: string;
  title: string;
  status: CaseStatusValue;
  priority: CasePriority;
  updated_at: string;
  clients: { display_name: string } | null;
  legal_domains: { name: string } | null;
  legal_case_types: { name: string } | null;
}

export function CasesListManager({
  cases,
  initialQuery = "",
  initialStatus = "",
}: {
  cases: CaseListRow[];
  initialQuery?: string;
  initialStatus?: string;
}) {
  const [search, setSearch] = React.useState(initialQuery);
  const [statusFilter, setStatusFilter] = React.useState(initialStatus);
  const [priorityFilter, setPriorityFilter] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return cases.filter((c) => {
      if (statusFilter && c.status !== statusFilter) return false;
      if (priorityFilter && c.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        c.reference.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        (c.clients?.display_name ?? "").toLowerCase().includes(q) ||
        (c.legal_domains?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [cases, search, statusFilter, priorityFilter]);

  return (
    <Panel contentClassName="p-0 sm:p-0">
      <DataTableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher par référence, intitulé, client ou domaine…"
        resultCount={filtered.length}
        resultLabel="dossier"
        onReset={() => {
          setSearch("");
          setStatusFilter("");
          setPriorityFilter("");
        }}
        filters={[
          {
            key: "status",
            label: "Statut",
            value: statusFilter,
            onChange: setStatusFilter,
            placeholder: "Tous les statuts",
            options: Object.entries(CASE_STATUS_LABELS).map(([k, v]) => ({
              value: k,
              label: v.label,
            })),
          },
          {
            key: "priority",
            label: "Priorité",
            value: priorityFilter,
            onChange: setPriorityFilter,
            placeholder: "Toutes priorités",
            options: Object.entries(PRIORITY_LABELS).map(([k, v]) => ({
              value: k,
              label: v.label,
            })),
          },
        ]}
      />

      {filtered.length === 0 ? (
        <div className="p-6">
          <EmptyBlock
            icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
            title="Aucun dossier trouvé"
            description="Ajustez vos filtres ou ouvrez un nouveau dossier."
          />
        </div>
      ) : (
        <>
          <div className="divide-y divide-[#EEF2F6] bg-white md:hidden">
            {filtered.map((c) => {
              const statusMeta = CASE_STATUS_LABELS[c.status];
              const prioMeta = PRIORITY_LABELS[c.priority];
              return (
                <Link
                  key={`m-${c.id}`}
                  href={`/espace-avocat/dossiers/${c.id}`}
                  className="block p-4 transition-colors active:bg-[#F8FAFC]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#2E68A6]">
                      {c.reference}
                    </span>
                    <StatusBadge
                      label={statusMeta.label}
                      tone={statusMeta.tone}
                    />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#18293A]">
                    {c.title}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span className="truncate font-medium text-[#4A5A6B]">
                      {c.clients?.display_name ?? "—"}
                    </span>
                    <StatusBadge
                      label={prioMeta.label}
                      tone={prioMeta.tone}
                    />
                  </div>
                  <p className="mt-1.5 text-[0.7rem] text-[#8594A6]">
                    {c.legal_domains?.name ? `${c.legal_domains.name} · ` : ""}
                    Mis à jour le {formatDateFr(c.updated_at)}
                  </p>
                </Link>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto bg-white md:block">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className={tableHeadClass}>
              <tr>
                <th className="py-3 pl-5 pr-4 whitespace-nowrap sm:pl-6">
                  Référence
                </th>
                <th className="py-3 pr-4 whitespace-nowrap">Intitulé</th>
                <th className="py-3 pr-4 whitespace-nowrap">Client</th>
                <th className="py-3 pr-4 whitespace-nowrap">Domaine</th>
                <th className="py-3 pr-4 whitespace-nowrap">Priorité</th>
                <th className="py-3 pr-4 whitespace-nowrap">Statut</th>
                <th className="py-3 pr-5 text-right whitespace-nowrap sm:pr-6">
                  Mise à jour
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const statusMeta = CASE_STATUS_LABELS[c.status];
                const prioMeta = PRIORITY_LABELS[c.priority];
                return (
                  <ClickableTableRow
                    key={c.id}
                    href={`/espace-avocat/dossiers/${c.id}`}
                  >
                    <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-semibold text-[#2E68A6] whitespace-nowrap sm:pl-6">
                      {c.reference}
                    </td>
                    <td className="max-w-[240px] py-3.5 pr-4">
                      <Link
                        href={`/espace-avocat/dossiers/${c.id}`}
                        className="block truncate font-semibold text-[#18293A] transition-colors hover:text-[#2E68A6]"
                      >
                        {c.title}
                      </Link>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium text-[#18293A] whitespace-nowrap">
                      {c.clients?.display_name ?? "—"}
                    </td>
                    <td className="py-3.5 pr-4 text-xs">
                      <div className="font-medium text-[#18293A]">
                        {c.legal_domains?.name ?? "—"}
                      </div>
                      {c.legal_case_types?.name && (
                        <div className="text-[#64748B]">
                          {c.legal_case_types.name}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <StatusBadge
                        label={prioMeta.label}
                        tone={prioMeta.tone}
                      />
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <StatusBadge
                        label={statusMeta.label}
                        tone={statusMeta.tone}
                      />
                    </td>
                    <td className="py-3.5 pr-5 text-right text-xs text-[#64748B] whitespace-nowrap sm:pr-6">
                      {formatDateFr(c.updated_at)}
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
