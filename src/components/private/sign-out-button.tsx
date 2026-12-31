"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Spinner } from "@/components/ui/loading";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignOutButton({
  label = "Se déconnecter",
  className = "btn-secondary",
}: {
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = React.useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // ignore sign-out errors when client auth is unavailable
    } finally {
      router.push("/connexion");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={signingOut}
      className={className}
    >
      {signingOut ? (
        <Spinner size="xs" label="Déconnexion..." />
      ) : (
        <LogOut className="h-4 w-4" aria-hidden="true" />
      )}
      <span>{signingOut ? "Sortie…" : label}</span>
    </button>
  );
}
