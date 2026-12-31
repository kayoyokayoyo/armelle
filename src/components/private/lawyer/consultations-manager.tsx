"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";
import {
  ClickableTableRow,
  DataTableToolbar,
} from "@/components/private/data-table-toolbar";
import {
  EmptyBlock,
  Panel,
  StatusBadge,
  UnderlineTabs,
  formatDateFr,
  tableHeadClass,
} from "@/components/private/ui";
import {
  CONSULTATION_STATUS_LABELS,
  type ConsultationStatus,
} from "@/types/private";

export type ConsultationListRow = {
  id: string;
  reference_id: string;
  requester_name: string;
  requester_email: string;
  domain_label: string;
  status: ConsultationStatus;
  created_at: string;
};

type FilterKey = "all" | "new" | "under_review" | "other";

export function ConsultationsManager({
  requests,
}: {
  requests: ConsultationListRow[];
}) {
  const [filter, setFilter] = React.useState<FilterKey>("all");
  const [search, setSearch] = React.useState("");

  const counts = React.useMemo(
    () => ({
      all: requests.length,
      new: requests.filter((r) => r.status === "new").length,
      under_review: requests.filter((r) => r.status === "under_review").length,
      other: requests.filter(
        (r) => r.status !== "new" && r.status !== "under_review"
      ).length,
    }),
    [requests]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (filter === "new" && r.status !== "new") return false;
      if (filter === "under_review" && r.status !== "under_review") return false;
      if (
        filter === "other" &&
        (r.status === "new" || r.status === "under_review")
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.reference_id.toLowerCase().includes(q) ||
        r.requester_name.toLowerCase().includes(q) ||
        r.requester_email.toLowerCase().includes(q) ||
        r.domain_label.toLowerCase().includes(q)
      );
    });
  }, [filter, requests, search]);

  return (
    <Panel contentClassName="p-0 sm:p-0">
      <div className="px-5 pt-4 sm:px-6">
        <UnderlineTabs
          activeKey={filter}
          onChange={setFilter}
          tabs={[
            { key: "all", label: "Toutes", count: counts.all },
            { key: "new", label: "Nouvelles", count: counts.new },
            {
              key: "under_review",
              label: "En examen",
              count: counts.under_review,
            },
            { key: "other", label: "Traitées", count: counts.other },
          ]}
        />
      </div>

      <DataTableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher par référence, demandeur, email ou domaine…"
        resultCount={filtered.length}
        resultLabel="consultation"
        onReset={() => {
          setSearch("");
          setFilter("all");
        }}
      />

      {filtered.length === 0 ? (
        <div className="p-6">
          <EmptyBlock
            icon={<Scale className="h-5 w-5" aria-hidden="true" />}
            title="Aucune consultation trouvée"
            description="Aucune demande ne correspond à ce filtre."
          />
        </div>
      ) : (
        <>
          <div className="divide-y divide-[#EEF2F6] bg-white md:hidden">
            {filtered.map((r) => {
              const meta = CONSULTATION_STATUS_LABELS[r.status];
              return (
                <Link
                  key={`m-${r.id}`}
                  href={`/espace-avocat/consultations/${r.id}`}
                  className="block p-4 transition-colors active:bg-[#F8FAFC]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#2E68A6]">
                      {r.reference_id}
                    </span>
                    <StatusBadge label={meta.label} tone={meta.tone} />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#18293A]">
                    {r.requester_name}
                  </p>
                  <p className="mt-1 truncate text-xs text-[#4A5A6B]">
                    {r.requester_email}
                  </p>
                  <p className="mt-1 text-[0.7rem] text-[#8594A6]">
                    {r.domain_label} · {formatDateFr(r.created_at)}
                  </p>
                </Link>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto bg-white md:block">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className={tableHeadClass}>
              <tr>
                <th className="py-3 pl-5 pr-4 whitespace-nowrap sm:pl-6">
                  Référence
                </th>
                <th className="py-3 pr-4 whitespace-nowrap">Demandeur</th>
                <th className="py-3 pr-4 whitespace-nowrap">Domaine</th>
                <th className="py-3 pr-4 whitespace-nowrap">Statut</th>
                <th className="py-3 pr-4 whitespace-nowrap">Reçue le</th>
                <th className="py-3 pr-5 text-right whitespace-nowrap sm:pr-6">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const meta = CONSULTATION_STATUS_LABELS[r.status];
                return (
                  <ClickableTableRow
                    key={r.id}
                    href={`/espace-avocat/consultations/${r.id}`}
                  >
                    <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-semibold text-[#2E68A6] whitespace-nowrap sm:pl-6">
                      {r.reference_id}
                    </td>
                    <td className="py-3.5 pr-4">
                      <Link
                        href={`/espace-avocat/consultations/${r.id}`}
                        className="font-semibold text-[#18293A] transition-colors hover:text-[#2E68A6]"
                      >
                        {r.requester_name}
                      </Link>
                      <p className="text-xs text-[#64748B]">
                        {r.requester_email}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#4A5A6B] whitespace-nowrap">
                      {r.domain_label}
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#64748B] whitespace-nowrap">
                      {formatDateFr(r.created_at)}
                    </td>
                    <td className="py-3.5 pr-5 text-right whitespace-nowrap sm:pr-6">
                      <Link
                        href={`/espace-avocat/consultations/${r.id}`}
                        className="link-arrow text-xs"
                      >
                        <span>Examiner</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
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
