"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FolderKanban, Search, Users, X } from "lucide-react";
import { Spinner } from "@/components/ui/loading";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/types/private";

interface CaseSuggestion {
  id: string;
  reference: string;
  title: string;
  status: string;
  subtitle: string | null;
}

interface ClientSuggestion {
  id: string;
  code: string;
  name: string;
  email: string | null;
}

interface FlatItem {
  key: string;
  href: string;
  type: "case" | "client";
  title: string;
  meta: string;
}

export function GlobalSearch({ role }: { role: AppRole }) {
  const router = useRouter();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [cases, setCases] = React.useState<CaseSuggestion[]>([]);
  const [clients, setClients] = React.useState<ClientSuggestion[]>([]);
  const [activeIndex, setActiveIndex] = React.useState(-1);

  const baseCasesPath =
    role === "AVOCAT" ? "/espace-avocat/dossiers" : "/espace-client/dossiers";
  const baseClientsPath = "/espace-avocat/clients";

  const flatItems = React.useMemo<FlatItem[]>(() => {
    const items: FlatItem[] = [];
    for (const c of cases) {
      items.push({
        key: `case-${c.id}`,
        href: `${baseCasesPath}/${c.id}`,
        type: "case",
        title: c.title,
        meta: c.subtitle ? `${c.reference} · ${c.subtitle}` : c.reference,
      });
    }
    for (const cl of clients) {
      items.push({
        key: `client-${cl.id}`,
        href: `${baseClientsPath}/${cl.id}`,
        type: "client",
        title: cl.name,
        meta: cl.email ? `${cl.code} · ${cl.email}` : cl.code,
      });
    }
    return items;
  }, [cases, clients, baseCasesPath]);

  React.useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 1) {
      setCases([]);
      setClients([]);
      setLoading(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          cases?: CaseSuggestion[];
          clients?: ClientSuggestion[];
        };
        setCases(data.cases ?? []);
        setClients(data.clients ?? []);
        setActiveIndex(-1);
      } catch {
        return;
      } finally {
        setLoading(false);
      }
    }, 120);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  React.useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  function navigateTo(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (activeIndex >= 0 && flatItems[activeIndex]) {
      navigateTo(flatItems[activeIndex].href);
      return;
    }
    const trimmed = query.trim();
    setOpen(false);
    router.push(
      trimmed
        ? `${baseCasesPath}?q=${encodeURIComponent(trimmed)}`
        : baseCasesPath
    );
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!open || flatItems.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? flatItems.length - 1 : prev - 1
      );
    }
  }

  const showDropdown = open && query.trim().length >= 1;

  return (
    <div ref={containerRef} className="relative hidden w-full max-w-sm md:block">
      <form onSubmit={handleSubmit} className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            role === "AVOCAT"
              ? "Rechercher un dossier ou client…"
              : "Rechercher un dossier…"
          }
          aria-label="Recherche rapide"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls="global-search-listbox"
          className="h-9 w-full rounded-lg border border-[#E4EAF1] bg-[#F8FAFC] pl-9 pr-8 text-xs text-[#18293A] placeholder:text-[#8594A6] transition-colors focus:border-[#2E68A6] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-[#2E68A6]/15"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCases([]);
              setClients([]);
              inputRef.current?.focus();
            }}
            aria-label="Effacer la recherche"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#8594A6] hover:text-[#18293A]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </form>

      {showDropdown && (
        <div
          id="global-search-listbox"
          role="listbox"
          className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[#E4EAF1] bg-white shadow-[0_14px_34px_rgba(18,33,38,0.12)]"
        >
          {loading ? (
            <div className="flex items-center gap-2 px-4 py-3 text-xs text-[#64748B]">
              <Spinner size="xs" />
              <span>Recherche…</span>
            </div>
          ) : flatItems.length === 0 ? (
            <div className="px-4 py-3 text-xs text-[#64748B]">
              Aucun résultat pour « {query.trim()} »
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto py-1.5">
              {cases.length > 0 && (
                <div>
                  <p className="px-3.5 pb-1 pt-1.5 text-[0.62rem] font-semibold uppercase tracking-wider text-[#8594A6]">
                    Dossiers
                  </p>
                  {cases.map((c, idx) => (
                    <button
                      key={`case-${c.id}`}
                      type="button"
                      role="option"
                      aria-selected={activeIndex === idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateTo(`${baseCasesPath}/${c.id}`)}
                      className={cn(
                        "flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-colors",
                        activeIndex === idx
                          ? "bg-[#EDF4FB] text-[#1E5693]"
                          : "hover:bg-[#F8FAFC]"
                      )}
                    >
                      <FolderKanban
                        className="h-4 w-4 shrink-0 text-[#2E68A6]"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-[#18293A]">
                          {c.title}
                        </span>
                        <span className="block truncate font-mono text-[0.68rem] text-[#64748B]">
                          {c.subtitle ? `${c.reference} · ${c.subtitle}` : c.reference}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {clients.length > 0 && (
                <div className={cases.length > 0 ? "mt-1 border-t border-[#EEF2F6] pt-1" : ""}>
                  <p className="px-3.5 pb-1 pt-1.5 text-[0.62rem] font-semibold uppercase tracking-wider text-[#8594A6]">
                    Clients
                  </p>
                  {clients.map((cl, idx) => {
                    const flatIdx = cases.length + idx;
                    return (
                      <button
                        key={`client-${cl.id}`}
                        type="button"
                        role="option"
                        aria-selected={activeIndex === flatIdx}
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() => navigateTo(`${baseClientsPath}/${cl.id}`)}
                        className={cn(
                          "flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-colors",
                          activeIndex === flatIdx
                            ? "bg-[#EDF4FB] text-[#1E5693]"
                            : "hover:bg-[#F8FAFC]"
                        )}
                      >
                        <Users
                          className="h-4 w-4 shrink-0 text-[#0F7652]"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-[#18293A]">
                            {cl.name}
                          </span>
                          <span className="block truncate text-[0.68rem] text-[#64748B]">
                            {cl.email ? `${cl.code} · ${cl.email}` : cl.code}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  navigateTo(
                    `${baseCasesPath}?q=${encodeURIComponent(query.trim())}`
                  )
                }
                className="mt-1 flex w-full items-center justify-between border-t border-[#EEF2F6] px-3.5 py-2 text-left text-[0.72rem] font-semibold text-[#2E68A6] hover:bg-[#F8FAFC]"
              >
                <span>Voir tous les résultats pour « {query.trim()} »</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
