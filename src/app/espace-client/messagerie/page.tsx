import { requireClient } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { MessagingWorkspace } from "@/components/private/messaging-workspace";

export const metadata = { title: "Ma messagerie" };

export default async function ClientMessagingPage() {
  const session = await requireClient();
  const supabase = await createSupabaseServerClient();

  let conversations: Parameters<typeof MessagingWorkspace>[0]["conversations"] = [];
  const messagesByConv: Parameters<typeof MessagingWorkspace>[0]["messagesByConv"] = {};
  let cases: Array<{ id: string; reference: string; title: string }> = [];

  if (supabase) {
    const [cvRes, msgRes, caRes] = await Promise.all([
      supabase
        .from("conversations")
        .select("id, subject, case_id, last_message_at, legal_cases(reference)")
        .eq("client_id", session.clientId)
        .order("last_message_at", { ascending: false }),
      supabase
        .from("messages")
        .select("id, conversation_id, sender_role, body, is_auto_ack, delivery_status, sent_at")
        .order("sent_at", { ascending: true }),
      supabase
        .from("legal_cases")
        .select("id, reference, title")
        .eq("client_id", session.clientId)
        .eq("is_visible_to_client", true),
    ]);
    conversations = (cvRes.data ?? []) as unknown as typeof conversations;
    for (const m of msgRes.data ?? []) {
      if (!messagesByConv[m.conversation_id]) messagesByConv[m.conversation_id] = [];
      messagesByConv[m.conversation_id].push(m);
    }
    cases = caRes.data ?? [];
  }

  return (
    <div>
      <PageHeader
        title="Ma messagerie"
        description="Échangez de manière sécurisée avec Me KABILA MUTEKE ARMEL 24h/24 (un accusé de réception automatique confirme chaque envoi)."
      />
      <MessagingWorkspace
        role="CLIENT"
        conversations={conversations}
        messagesByConv={messagesByConv}
        cases={cases}
      />
    </div>
  );
}
