import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/security/audit";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session || session.accountStatus !== "active") {
    return NextResponse.json({ ok: false, message: "Non authentifié." }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Stockage non configuré." }, { status: 503 });
  }

  const { id } = await params;

  const { data: doc } = await admin
    .from("documents")
    .select("id, title, client_id, source, current_version_number")
    .eq("id", id)
    .maybeSingle();

  if (!doc) {
    return NextResponse.json({ ok: false, message: "Document introuvable." }, { status: 404 });
  }

  if (session.role === "CLIENT") {
    const isOwnSubmission = doc.source === "client_submission" && doc.client_id === session.clientId;
    let isShared = false;

    if (!isOwnSubmission && session.clientId) {
      const { data: share } = await admin
        .from("document_shares")
        .select("id, can_download, expires_at, revoked_at")
        .eq("document_id", doc.id)
        .eq("client_id", session.clientId)
        .is("revoked_at", null)
        .maybeSingle();

      if (share && share.can_download && (!share.expires_at || new Date(share.expires_at).getTime() > Date.now())) {
        isShared = true;
      }
    }

    if (!isOwnSubmission && !isShared) {
      return NextResponse.json({ ok: false, message: "Accès refusé à ce document." }, { status: 403 });
    }
  }

  const { data: version } = await admin
    .from("document_versions")
    .select("bucket_name, storage_path, original_filename")
    .eq("document_id", doc.id)
    .eq("version_number", doc.current_version_number)
    .maybeSingle();

  if (!version) {
    return NextResponse.json({ ok: false, message: "Version du fichier introuvable." }, { status: 404 });
  }

  const { data: signed, error } = await admin.storage
    .from(version.bucket_name)
    .createSignedUrl(version.storage_path, 300, {
      download: version.original_filename,
    });

  if (error || !signed?.signedUrl) {
    return NextResponse.json({ ok: false, message: "Impossible de générer le lien sécurisé." }, { status: 500 });
  }

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: session.role,
    action: "document.download_signed",
    entityType: "document",
    entityId: doc.id,
    summary: "Téléchargement sécurisé (lien signé temporaire 5 min)",
  });

  return NextResponse.redirect(signed.signedUrl);
}
