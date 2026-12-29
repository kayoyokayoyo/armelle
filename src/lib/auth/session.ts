import { redirect } from "next/navigation";
import { createSupabaseServerClient, createSupabaseAdminClient } from "@/lib/supabase/server";
import type { AccountStatus, AppRole, SessionContext } from "@/types/private";

/**
 * Récupère et vérifie côté serveur l'identité, le rôle réel (`user_roles`)
 * et le statut du compte (`profiles.account_status`).
 * Ne fait jamais confiance à une valeur envoyée par le navigateur.
 */
export async function getServerSession(): Promise<SessionContext | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const [{ data: profile }, { data: roleRow }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, full_name, account_status, timezone, avatar_url")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (!profile || !roleRow) return null;

  const role = roleRow.role as AppRole;
  const accountStatus = profile.account_status as AccountStatus;

  if (role !== "AVOCAT" && role !== "CLIENT") return null;

  let clientId: string | null = null;
  if (role === "CLIENT") {
    const db = createSupabaseAdminClient() ?? supabase;
    const { data: client } = await db
      .from("clients")
      .select("id, portal_status, is_archived")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!client || client.is_archived || client.portal_status === "suspended" || client.portal_status === "revoked") {
      return {
        userId: user.id,
        email: profile.email,
        fullName: profile.full_name,
        role,
        accountStatus: (client?.portal_status as AccountStatus) || "suspended",
        clientId: null,
        timezone: profile.timezone || "Africa/Lubumbashi",
        avatarUrl: profile.avatar_url || null,
      };
    }

    clientId = client.id;
  }

  return {
    userId: user.id,
    email: profile.email,
    fullName: profile.full_name,
    role,
    accountStatus,
    clientId,
    timezone: profile.timezone || "Africa/Lubumbashi",
    avatarUrl: profile.avatar_url || null,
  };
}

export async function requireSession(): Promise<SessionContext> {
  const session = await getServerSession();
  if (!session) {
    redirect("/connexion");
  }
  if (session.accountStatus !== "active") {
    redirect("/connexion?erreur=compte_suspendu");
  }
  return session;
}

export async function requireLawyer(): Promise<SessionContext> {
  const session = await requireSession();
  if (session.role !== "AVOCAT") {
    redirect("/espace-client");
  }
  return session;
}

export async function requireClient(): Promise<SessionContext & { clientId: string }> {
  const session = await requireSession();
  if (session.role !== "CLIENT") {
    redirect("/espace-avocat");
  }
  if (!session.clientId) {
    redirect("/connexion?erreur=compte_suspendu");
  }
  return { ...session, clientId: session.clientId };
}
