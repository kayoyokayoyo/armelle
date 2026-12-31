import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  WorkspaceShell,
  type WorkspaceNavItem,
} from "@/components/private/workspace-shell";
import type { NotificationItem } from "@/components/private/notifications-bell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "Espace Avocat — KMA Légal",
    template: "%s | Espace Avocat — KMA Légal",
  },
  robots: { index: false, follow: false },
};

export default async function EspaceAvocatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let unreadNotifs = 0;
  let notifications: NotificationItem[] = [];
  let pendingConsults = 0;
  let pendingDocs = 0;
  let pendingTasks = 0;
  let unreadMessages = 0;

  if (supabase) {
    const [n, nList, c, d, t, m] = await Promise.all([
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
      supabase
        .from("consultation_requests")
        .select("id", { count: "exact", head: true })
        .in("status", ["new", "under_review"]),
      supabase
        .from("documents")
        .select("id", { count: "exact", head: true })
        .eq("review_status", "pending_review"),
      supabase
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .in("status", ["todo", "in_progress"]),
      supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("sender_role", "CLIENT")
        .neq("delivery_status", "read"),
    ]);
    unreadNotifs = n.count ?? 0;
    notifications = (nList.data ?? []) as NotificationItem[];
    pendingConsults = c.count ?? 0;
    pendingDocs = d.count ?? 0;
    pendingTasks = t.count ?? 0;
    unreadMessages = m.count ?? 0;
  }

  const navItems: WorkspaceNavItem[] = [
    {
      label: "Tableau de bord",
      href: "/espace-avocat",
      icon: "dashboard",
      group: "Principal",
    },
    {
      label: "Clients",
      href: "/espace-avocat/clients",
      icon: "clients",
      group: "Gestion",
    },
    {
      label: "Dossiers",
      href: "/espace-avocat/dossiers",
      icon: "cases",
      group: "Gestion",
    },
    {
      label: "Consultations",
      href: "/espace-avocat/consultations",
      icon: "consultations",
      badge: pendingConsults,
      group: "Gestion",
    },
    {
      label: "Rendez-vous",
      href: "/espace-avocat/agenda",
      icon: "agenda",
      group: "Organisation",
    },
    {
      label: "Tâches & délais",
      href: "/espace-avocat/taches",
      icon: "tasks",
      badge: pendingTasks,
      group: "Organisation",
    },
    {
      label: "Documents",
      href: "/espace-avocat/documents",
      icon: "documents",
      badge: pendingDocs,
      group: "Cabinet",
    },
    {
      label: "Messagerie",
      href: "/espace-avocat/messagerie",
      icon: "messages",
      badge: unreadMessages,
      group: "Cabinet",
    },
    {
      label: "Actualités",
      href: "/espace-avocat/actualites",
      icon: "blog",
      group: "Publication",
    },
    {
      label: "Paramètres",
      href: "/espace-avocat/parametres",
      icon: "settings",
      group: "Publication",
    },
  ];

  const bottomNavItems: WorkspaceNavItem[] = [
    { label: "Accueil", href: "/espace-avocat", icon: "dashboard" },
    { label: "Dossiers", href: "/espace-avocat/dossiers", icon: "cases" },
    { label: "Clients", href: "/espace-avocat/clients", icon: "clients" },
    {
      label: "Consult.",
      href: "/espace-avocat/consultations",
      icon: "consultations",
      badge: pendingConsults,
    },
    {
      label: "Messages",
      href: "/espace-avocat/messagerie",
      icon: "messages",
      badge: unreadMessages,
    },
  ];

  return (
    <WorkspaceShell
      role="AVOCAT"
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
