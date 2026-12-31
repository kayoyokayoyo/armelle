import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { WorkspaceShell, type WorkspaceNavItem } from "@/components/private/workspace-shell";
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

  if (supabase) {
    const [n, nList, c, d] = await Promise.all([
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("recipient_user_id", session.userId)
        .eq("is_read", false),
      supabase
        .from("notifications")
        .select("id, kind, title, body_safe, link_path, entity_type, is_read, created_at")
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
    ]);
    unreadNotifs = n.count ?? 0;
    notifications = (nList.data ?? []) as NotificationItem[];
    pendingConsults = c.count ?? 0;
    pendingDocs = d.count ?? 0;
  }

  const navItems: WorkspaceNavItem[] = [
    { label: "Tableau de bord", href: "/espace-avocat", icon: "dashboard", group: "Principal" },
    { label: "Rendez-vous", href: "/espace-avocat/agenda", icon: "agenda", group: "Gestion" },
    { label: "Consultations", href: "/espace-avocat/consultations", icon: "consultations", badge: pendingConsults, group: "Gestion" },
    { label: "Dossiers", href: "/espace-avocat/dossiers", icon: "cases", group: "Gestion" },
    { label: "Clients", href: "/espace-avocat/clients", icon: "clients", group: "Gestion" },
    { label: "Documents", href: "/espace-avocat/documents", icon: "documents", badge: pendingDocs, group: "Cabinet" },
    { label: "Modèles", href: "/espace-avocat/modeles", icon: "templates", group: "Cabinet" },
    { label: "Tâches", href: "/espace-avocat/taches", icon: "tasks", group: "Cabinet" },
    { label: "Messagerie", href: "/espace-avocat/messagerie", icon: "messages", group: "Échanges" },
    { label: "Profil", href: "/espace-avocat/parametres", icon: "profile", group: "Compte" },
  ];

  const bottomNavItems: WorkspaceNavItem[] = [
    { label: "Rendez-vous", href: "/espace-avocat/agenda", icon: "agenda" },
    { label: "Consultations", href: "/espace-avocat/consultations", icon: "consultations", badge: pendingConsults },
    { label: "Dossiers", href: "/espace-avocat/dossiers", icon: "cases" },
    { label: "Clients", href: "/espace-avocat/clients", icon: "clients" },
    { label: "Profil", href: "/espace-avocat/parametres", icon: "profile" },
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
