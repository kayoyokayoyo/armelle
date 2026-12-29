"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

export function CreateClientForm() {
  return (
    <Link
      href="/espace-avocat/clients/nouveau"
      className="inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-gold-600"
    >
      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Nouveau client</span>
    </Link>
  );
}
