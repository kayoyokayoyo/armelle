import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { sanitizeFilename, validateUploadedFile } from "@/lib/security/files";
import { logAuditEvent } from "@/lib/security/audit";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session || session.accountStatus !== "active") {
    return NextResponse.json({ ok: false, message: "Non authentifié." }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Stockage non configuré." }, { status: 503 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, message: "Aucun fichier fourni." }, { status: 400 });
  }

  const validation = validateUploadedFile(file);
  if (!validation.ok) {
    return NextResponse.json({ ok: false, message: validation.message }, { status: 422 });
  }

  const title = String(formData.get("title") || file.name).trim();
  const category = String(formData.get("category") || "piece_generale").trim();
  const caseId = String(formData.get("case_id") || "").trim() || null;
  let clientId = String(formData.get("client_id") || "").trim() || null;
  const description = String(formData.get("description") || "").trim() || null;

  const isLawyer = session.role === "AVOCAT";
  if (!isLawyer) {
    if (!session.clientId) {
      return NextResponse.json({ ok: false, message: "Compte client invalide." }, { status: 403 });
    }
    clientId = session.clientId;
  }

  const bucket = isLawyer ? "case-documents" : "client-inbox";
  const safeName = sanitizeFilename(file.name);
  const uniquePrefix = crypto.randomBytes(6).toString("hex");
  const folder = caseId || clientId || "general";
  const storagePath = `${folder}/${Date.now()}-${uniquePrefix}-${safeName}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const checksum = crypto.createHash("sha256").update(buffer).digest("hex");

  const { error: uploadError } = await admin.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ ok: false, message: uploadError.message }, { status: 500 });
  }

  const { data: doc, error: docError } = await admin
    .from("documents")
    .insert({
      case_id: caseId,
      client_id: clientId,
      title,
      description,
      category,
      source: isLawyer ? "lawyer_upload" : "client_submission",
      visibility: "private",
      review_status: isLawyer ? "accepted" : "pending_review",
      current_version_number: 1,
      uploaded_by: session.userId,
    })
    .select("id")
    .single();

  if (docError || !doc) {
    return NextResponse.json({ ok: false, message: docError?.message ?? "Erreur base de données." }, { status: 500 });
  }

  await admin.from("document_versions").insert({
    document_id: doc.id,
    version_number: 1,
    bucket_name: bucket,
    storage_path: storagePath,
    original_filename: file.name,
    mime_type: file.type || "application/octet-stream",
    file_size_bytes: file.size,
    checksum_sha256: checksum,
    uploaded_by: session.userId,
  });

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: session.role,
    action: isLawyer ? "document.uploaded" : "document.client_submitted",
    entityType: "document",
    entityId: doc.id,
    summary: `Dépôt de document (${bucket})`,
  });

  return NextResponse.json({
    ok: true,
    documentId: doc.id,
    message: isLawyer
      ? "Document enregistré dans la bibliothèque."
      : "Document transmis dans la zone de réception sécurisée. Il sera examiné par votre avocat.",
  });
}
