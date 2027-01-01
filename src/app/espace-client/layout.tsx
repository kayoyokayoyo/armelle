import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  WorkspaceShell,
  type WorkspaceNavItem,
} from "@/components/private/workspace-shell";
import type { NotificationItem } from "@/components/private/notifications-bell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "Espace Client — KMA Légal",
    template: "%s | Espace Client — KMA Légal",
  },
  robots: { index: false, follow: false },
};

export default async function EspaceClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();

  let unreadNotifs = 0;
  let notifications: NotificationItem[] = [];

  if (supabase) {
    const [countRes, listRes] = await Promise.all([
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("recipient_user_id", session.userId)
        .eq("is_read", false),
      supabase
        .from("notifications")
        .select(
          "id, kind, title, body_safe, link_path, entity_type, is_read, created_at"
        )
        .eq("recipient_user_id", session.userId)
        .order("created_at", { ascending: false })
        .limit(15),
    ]);
    unreadNotifs = countRes.count ?? 0;
    notifications = (listRes.data ?? []) as NotificationItem[];
  }

  const navItems: WorkspaceNavItem[] = [
    {
      label: "Tableau de bord",
      href: "/espace-client",
      icon: "dashboard",
      group: "Principal",
    },
    {
      label: "Mes dossiers",
      href: "/espace-client/dossiers",
      icon: "cases",
      group: "Suivi",
    },
    {
      label: "Rendez-vous",
      href: "/espace-client/rendez-vous",
      icon: "agenda",
      group: "Suivi",
    },
    {
      label: "Consultations",
      href: "/espace-client/consultations",
      icon: "consultations",
      group: "Suivi",
    },
    {
      label: "Documents",
      href: "/espace-client/documents",
      icon: "documents",
      group: "Échanges",
    },
    {
      label: "Messagerie",
      href: "/espace-client/messagerie",
      icon: "messages",
      group: "Échanges",
    },
    {
      label: "Mon profil",
      href: "/espace-client/profil",
      icon: "profile",
      group: "Compte",
    },
  ];

  const bottomNavItems: WorkspaceNavItem[] = [
    { label: "Accueil", href: "/espace-client", icon: "dashboard" },
    { label: "Dossiers", href: "/espace-client/dossiers", icon: "cases" },
    { label: "RDV", href: "/espace-client/rendez-vous", icon: "agenda" },
    { label: "Docs", href: "/espace-client/documents", icon: "documents" },
    { label: "Messages", href: "/espace-client/messagerie", icon: "messages" },
  ];

  return (
    <WorkspaceShell
      role="CLIENT"
      userId={session.userId}
      clientId={session.clientId}
      userName={session.fullName}
      userEmail={session.email}
      unreadNotifications={unreadNotifs}
      notifications={notifications}
      navItems={navItems}
      bottomNavItems={bottomNavItems}
    >
      {children}
    </WorkspaceShell>
  );
}
