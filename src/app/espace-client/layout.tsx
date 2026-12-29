import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { WorkspaceShell, type WorkspaceNavItem } from "@/components/private/workspace-shell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "Espace Client — KMA Juridique",
    template: "%s | Espace Client — KMA Juridique",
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
  if (supabase) {
    const { count } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("recipient_user_id", session.userId)
      .eq("is_read", false);
    unreadNotifs = count ?? 0;
  }

  const navItems: WorkspaceNavItem[] = [
    { label: "Tableau de bord", href: "/espace-client", icon: "dashboard", group: "Principal" },
    { label: "Dossiers", href: "/espace-client/dossiers", icon: "cases", group: "Suivi" },
    { label: "Documents", href: "/espace-client/documents", icon: "documents", group: "Suivi" },
    { label: "Consultations", href: "/espace-client/consultations", icon: "consultations", group: "Suivi" },
    { label: "Rendez-vous", href: "/espace-client/rendez-vous", icon: "agenda", group: "Échanges" },
    { label: "Messagerie", href: "/espace-client/messagerie", icon: "messages", group: "Échanges" },
    { label: "Profil", href: "/espace-client/profil", icon: "profile", group: "Compte" },
  ];

  return (
    <WorkspaceShell
      role="CLIENT"
      userName={session.fullName}
      userEmail={session.email}
      unreadNotifications={unreadNotifs}
      navItems={navItems}
    >
      {children}
    </WorkspaceShell>
  );
}
