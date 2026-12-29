import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { WorkspaceShell, type WorkspaceNavItem } from "@/components/private/workspace-shell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "Espace Avocat — KMA Juridique",
    template: "%s | Espace Avocat — KMA Juridique",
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
  let pendingConsults = 0;
  let pendingDocs = 0;

  if (supabase) {
    const [n, c, d] = await Promise.all([
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("recipient_user_id", session.userId)
        .eq("is_read", false),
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
    pendingConsults = c.count ?? 0;
    pendingDocs = d.count ?? 0;
  }

  const navItems: WorkspaceNavItem[] = [
    { label: "Tableau de bord", href: "/espace-avocat", icon: "dashboard", group: "Principal" },
    { label: "Clients", href: "/espace-avocat/clients", icon: "clients", group: "Dossiers & Clients" },
    { label: "Dossiers", href: "/espace-avocat/dossiers", icon: "cases", group: "Dossiers & Clients" },
    { label: "Documents", href: "/espace-avocat/documents", icon: "documents", badge: pendingDocs, group: "Dossiers & Clients" },
    { label: "Modèles & Actes", href: "/espace-avocat/modeles", icon: "templates", group: "Dossiers & Clients" },
    { label: "Consultations", href: "/espace-avocat/consultations", icon: "consultations", badge: pendingConsults, group: "Organisation" },
    { label: "Agenda", href: "/espace-avocat/agenda", icon: "agenda", group: "Organisation" },
    { label: "Tâches & délais", href: "/espace-avocat/taches", icon: "tasks", group: "Organisation" },
    { label: "Messagerie", href: "/espace-avocat/messagerie", icon: "messages", group: "Organisation" },
    { label: "Actualités / Blog", href: "/espace-avocat/actualites", icon: "blog", group: "Publication & Réglages" },
    { label: "Paramètres", href: "/espace-avocat/parametres", icon: "settings", group: "Publication & Réglages" },
  ];

  return (
    <WorkspaceShell
      role="AVOCAT"
      userName={session.fullName}
      userEmail={session.email}
      unreadNotifications={unreadNotifs}
      navItems={navItems}
    >
      {children}
    </WorkspaceShell>
  );
}
