"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";
import { EmptyBlock, Panel, StatusBadge, formatDateFr } from "@/components/private/ui";
import { cn } from "@/lib/utils";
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

export function ConsultationsManager({ requests }: { requests: ConsultationListRow[] }) {
  const [filter, setFilter] = React.useState<FilterKey>("all");

  const filtered = React.useMemo(() => {
    if (filter === "all") return requests;
    if (filter === "new") return requests.filter((r) => r.status === "new");
    if (filter === "under_review") {
      return requests.filter((r) => r.status === "under_review");
    }
    return requests.filter((r) => r.status !== "new" && r.status !== "under_review");
  }, [filter, requests]);

  const counts = {
    all: requests.length,
    new: requests.filter((r) => r.status === "new").length,
    under_review: requests.filter((r) => r.status === "under_review").length,
  };

  return (
    <Panel>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: `Toutes (${counts.all})` },
            { key: "new", label: `Nouvelles (${counts.new})` },
            { key: "under_review", label: `En examen (${counts.under_review})` },
            { key: "other", label: "Traitées" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors",
              filter === tab.key
                ? "border-navy-950 bg-navy-950 text-white"
                : "border-border-subtle bg-surface text-muted hover:border-border-strong hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyBlock
          icon={<Scale className="h-5 w-5" aria-hidden="true" />}
          title="Aucune consultation trouvée"
          description="Aucune demande ne correspond à ce filtre pour le moment."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-border-subtle bg-surface text-[0.7rem] font-semibold uppercase tracking-wider text-muted-soft">
              <tr>
                <th className="py-3 pl-3 pr-4">Référence</th>
                <th className="py-3 pr-4">Demandeur</th>
                <th className="py-3 pr-4">Domaine</th>
                <th className="py-3 pr-4">Statut</th>
                <th className="py-3 pr-4">Reçue le</th>
                <th className="py-3 pr-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filtered.map((r) => {
                const meta = CONSULTATION_STATUS_LABELS[r.status];
                return (
                  <tr
                    key={r.id}
                    className="transition-colors hover:bg-surface/70"
                  >
                    <td className="py-3.5 pl-3 pr-4 font-mono text-xs font-bold text-action-600">
                      {r.reference_id}
                    </td>
                    <td className="py-3.5 pr-4">
                      <Link
                        href={`/espace-avocat/consultations/${r.id}`}
                        className="font-semibold text-foreground transition-colors hover:text-action-600"
                      >
                        {r.requester_name}
                      </Link>
                      <p className="text-xs text-muted-soft">{r.requester_email}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-muted">
                      {r.domain_label}
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-muted-soft">
                      {formatDateFr(r.created_at)}
                    </td>
                    <td className="py-3.5 pr-3 text-right">
                      <Link
                        href={`/espace-avocat/consultations/${r.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-action-600 hover:underline"
                      >
                        <span>Examiner</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
