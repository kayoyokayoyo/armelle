"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FolderKanban } from "lucide-react";
import { DataTableToolbar } from "@/components/private/data-table-toolbar";
import {
  EmptyBlock,
  Panel,
  StatusBadge,
  formatDateFr,
} from "@/components/private/ui";
import { CASE_STATUS_LABELS, type CaseStatusValue } from "@/types/private";

export interface ClientCaseRow {
  id: string;
  reference: string;
  title: string;
  status: CaseStatusValue;
  client_summary: string | null;
  updated_at: string;
  legal_domains: { name: string } | null;
  legal_case_types: { name: string } | null;
}

export function ClientCasesManager({
  cases,
  initialQuery = "",
}: {
  cases: ClientCaseRow[];
  initialQuery?: string;
}) {
  const [search, setSearch] = React.useState(initialQuery);
  const [statusFilter, setStatusFilter] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return cases.filter((c) => {
      if (statusFilter && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.reference.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        (c.legal_domains?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [cases, search, statusFilter]);

  return (
    <Panel contentClassName="p-0 sm:p-0">
      <DataTableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher par référence, intitulé ou domaine…"
        resultCount={filtered.length}
        resultLabel="dossier"
        onReset={() => {
          setSearch("");
          setStatusFilter("");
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
        ]}
      />

      <div className="p-5 sm:p-6">
        {filtered.length === 0 ? (
          <EmptyBlock
            icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
            title="Aucun dossier trouvé"
            description="Ajustez vos filtres ou attendez la mise à disposition d'un dossier."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((c) => {
              const meta = CASE_STATUS_LABELS[c.status];
              return (
                <Link
                  key={c.id}
                  href={`/espace-client/dossiers/${c.id}`}
                  className="group flex flex-col rounded-xl border border-[#E4EAF1] bg-[#F8FAFC] p-5 transition-all hover:border-[#2E68A6] hover:bg-white hover:shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[0.72rem] font-semibold uppercase tracking-wider text-[#2E68A6]">
                      {c.reference}
                    </span>
                    <StatusBadge label={meta.label} tone={meta.tone} />
                  </div>
                  <h2 className="mt-3 font-display text-base font-bold text-[#18293A] transition-colors group-hover:text-[#2E68A6]">
                    {c.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#64748B]">
                    {c.legal_domains?.name ?? "—"} ·{" "}
                    {c.legal_case_types?.name ?? "—"}
                  </p>
                  {c.client_summary && (
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#4A5A6B]">
                      {c.client_summary}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-4 text-[0.72rem] text-[#64748B]">
                    <span>Mis à jour le {formatDateFr(c.updated_at)}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2E68A6]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </Panel>
  );
}
