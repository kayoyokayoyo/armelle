"use client";

import * as React from "react";
import Link from "next/link";
import { Users } from "lucide-react";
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

export interface ClientListRow {
  id: string;
  client_code: string;
  client_type: "individual" | "company";
  display_name: string;
  email: string | null;
  phone: string | null;
  portal_status: string | null;
  created_at: string;
}

export function ClientsListManager({
  clients,
}: {
  clients: ClientListRow[];
}) {
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("");
  const [portalFilter, setPortalFilter] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (typeFilter && c.client_type !== typeFilter) return false;
      if (portalFilter) {
        const status = c.portal_status || "none";
        if (status !== portalFilter) return false;
      }
      if (!q) return true;
      return (
        c.display_name.toLowerCase().includes(q) ||
        c.client_code.toLowerCase().includes(q) ||
        (c.email ?? "").toLowerCase().includes(q) ||
        (c.phone ?? "").toLowerCase().includes(q)
      );
    });
  }, [clients, search, typeFilter, portalFilter]);

  return (
    <Panel contentClassName="p-0 sm:p-0">
      <DataTableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher par nom, code, email ou téléphone…"
        resultCount={filtered.length}
        resultLabel="client"
        onReset={() => {
          setSearch("");
          setTypeFilter("");
          setPortalFilter("");
        }}
        filters={[
          {
            key: "type",
            label: "Type de client",
            value: typeFilter,
            onChange: setTypeFilter,
            placeholder: "Tous les types",
            options: [
              { value: "individual", label: "Personnes physiques" },
              { value: "company", label: "Personnes morales" },
            ],
          },
          {
            key: "portal",
            label: "Accès portail",
            value: portalFilter,
            onChange: setPortalFilter,
            placeholder: "Tous les accès",
            options: [
              { value: "active", label: "Actif" },
              { value: "invited", label: "Invité" },
              { value: "suspended", label: "Suspendu" },
              { value: "revoked", label: "Révoqué" },
              { value: "none", label: "Sans compte" },
            ],
          },
        ]}
      />

      {filtered.length === 0 ? (
        <div className="p-6">
          <EmptyBlock
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            title="Aucun client trouvé"
            description="Ajustez votre recherche ou créez une nouvelle fiche client."
          />
        </div>
      ) : (
        <>
          <div className="divide-y divide-[#EEF2F6] bg-white md:hidden">
            {filtered.map((c) => {
              const statusTone =
                c.portal_status === "active"
                  ? "success"
                  : c.portal_status === "invited"
                  ? "warning"
                  : c.portal_status === "suspended" ||
                    c.portal_status === "revoked"
                  ? "error"
                  : "neutral";
              const statusLabel =
                c.portal_status === "active"
                  ? "Actif"
                  : c.portal_status === "invited"
                  ? "Invité"
                  : c.portal_status === "suspended"
                  ? "Suspendu"
                  : c.portal_status === "revoked"
                  ? "Révoqué"
                  : "Sans compte";
              return (
                <Link
                  key={`m-${c.id}`}
                  href={`/espace-avocat/clients/${c.id}`}
                  className="block p-4 transition-colors active:bg-[#F8FAFC]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#2E68A6]">
                      {c.client_code}
                    </span>
                    <StatusBadge label={statusLabel} tone={statusTone} />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#18293A]">
                    {c.display_name}
                  </p>
                  <p className="mt-1 truncate text-xs text-[#4A5A6B]">
                    {c.email || c.phone || "Aucun contact"}
                  </p>
                  <p className="mt-1 text-[0.7rem] text-[#8594A6]">
                    {c.client_type === "company"
                      ? "Personne morale"
                      : "Personne physique"}{" "}
                    · {formatDateFr(c.created_at)}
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
                  Code
                </th>
                <th className="py-3 pr-4 whitespace-nowrap">
                  Nom / Raison sociale
                </th>
                <th className="py-3 pr-4 whitespace-nowrap">Type</th>
                <th className="py-3 pr-4 whitespace-nowrap">Contact</th>
                <th className="py-3 pr-4 whitespace-nowrap">Accès portail</th>
                <th className="py-3 pr-5 text-right whitespace-nowrap sm:pr-6">
                  Créé le
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const statusTone =
                  c.portal_status === "active"
                    ? "success"
                    : c.portal_status === "invited"
                    ? "warning"
                    : c.portal_status === "suspended" ||
                      c.portal_status === "revoked"
                    ? "error"
                    : "neutral";
                const statusLabel =
                  c.portal_status === "active"
                    ? "Actif"
                    : c.portal_status === "invited"
                    ? "Invité"
                    : c.portal_status === "suspended"
                    ? "Suspendu"
                    : c.portal_status === "revoked"
                    ? "Révoqué"
                    : "Sans compte";
                return (
                  <ClickableTableRow
                    key={c.id}
                    href={`/espace-avocat/clients/${c.id}`}
                  >
                    <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-semibold text-[#2E68A6] whitespace-nowrap sm:pl-6">
                      {c.client_code}
                    </td>
                    <td className="py-3.5 pr-4">
                      <Link
                        href={`/espace-avocat/clients/${c.id}`}
                        className="font-semibold text-[#18293A] transition-colors hover:text-[#2E68A6]"
                      >
                        {c.display_name}
                      </Link>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#4A5A6B] whitespace-nowrap">
                      {c.client_type === "company"
                        ? "Personne morale"
                        : "Personne physique"}
                    </td>
                    <td className="py-3.5 pr-4 text-xs">
                      <div className="font-medium text-[#18293A]">
                        {c.email || "—"}
                      </div>
                      {c.phone && (
                        <div className="text-[#64748B]">{c.phone}</div>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <StatusBadge label={statusLabel} tone={statusTone} />
                    </td>
                    <td className="py-3.5 pr-5 text-right text-xs text-[#64748B] whitespace-nowrap sm:pr-6">
                      {formatDateFr(c.created_at)}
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
