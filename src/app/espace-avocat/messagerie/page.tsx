import { requireLawyer } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/private/ui";
import { MessagingWorkspace } from "@/components/private/messaging-workspace";

export const metadata = { title: "Messagerie" };

export default async function LawyerMessagingPage() {
  await requireLawyer();
  const supabase = await createSupabaseServerClient();

  let conversations: Parameters<typeof MessagingWorkspace>[0]["conversations"] = [];
  const messagesByConv: Parameters<typeof MessagingWorkspace>[0]["messagesByConv"] = {};
  let clients: Array<{ id: string; display_name: string }> = [];
  let cases: Array<{ id: string; reference: string; title: string }> = [];

  if (supabase) {
    const [cvWithPresence, msgRes, clRes, caRes] = await Promise.all([
      supabase
        .from("conversations")
        .select(
          "id, subject, client_id, case_id, last_message_at, clients(id, display_name, user_id, last_seen_at), legal_cases(reference)"
        )
        .order("last_message_at", { ascending: false }),
      supabase
        .from("messages")
        .select("id, conversation_id, sender_role, body, is_auto_ack, delivery_status, sent_at")
        .order("sent_at", { ascending: true }),
      supabase.from("clients").select("id, display_name").order("display_name"),
      supabase.from("legal_cases").select("id, reference, title").order("updated_at", { ascending: false }),
    ]);

    if (cvWithPresence.error) {
      // Fallback si la migration 202701010001_user_presence.sql n'est pas encore exécutée
      const fallbackRes = await supabase
        .from("conversations")
        .select(
          "id, subject, client_id, case_id, last_message_at, clients(id, display_name, user_id), legal_cases(reference)"
        )
        .order("last_message_at", { ascending: false });
      conversations = (fallbackRes.data ?? []) as unknown as typeof conversations;
    } else {
      conversations = (cvWithPresence.data ?? []) as unknown as typeof conversations;
    }

    for (const m of msgRes.data ?? []) {
      if (!messagesByConv[m.conversation_id]) messagesByConv[m.conversation_id] = [];
      messagesByConv[m.conversation_id].push(m);
    }
    clients = clRes.data ?? [];
    cases = caRes.data ?? [];
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Cabinet"
        title="Messagerie"
      />
      <MessagingWorkspace
        role="AVOCAT"
        conversations={conversations}
        messagesByConv={messagesByConv}
        clients={clients}
        cases={cases}
      />
    </div>
  );
}
