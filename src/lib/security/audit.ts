import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import type { AppRole } from "@/types/private";

export interface AuditEntry {
  actorUserId?: string | null;
  actorRole?: AppRole | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Journalise les actions sensibles sans stocker de contenu confidentiel superflu.
 */
export async function logAuditEvent(entry: AuditEntry): Promise<void> {
  try {
    const db = createSupabaseAdminClient() ?? (await createSupabaseServerClient());
    if (!db) return;

    await db.from("audit_logs").insert({
      actor_user_id: entry.actorUserId ?? null,
      actor_role: entry.actorRole ?? null,
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId ?? null,
      summary: entry.summary ?? null,
      metadata: entry.metadata ?? {},
    });
  } catch {
    // Ne pas interrompre le flux métier si l'audit rencontre un souci transitoire.
  }
}
