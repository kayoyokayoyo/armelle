import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { getServerSession } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/security/audit";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session || session.role !== "AVOCAT" || session.accountStatus !== "active") {
    return NextResponse.json({ ok: false, message: "Accès réservé à l'avocat." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") === "docx" ? "docx" : "pdf";
  const { id } = await params;

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Base de données non configurée." }, { status: 503 });
  }

  const { data: gen } = await admin
    .from("document_generations")
    .select("*, document_templates(bucket_name, storage_path)")
    .eq("id", id)
    .maybeSingle();

  if (!gen) {
    return NextResponse.json({ ok: false, message: "Génération introuvable." }, { status: 404 });
  }

  const safeTitle = String(gen.title || "document").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 60);

  if (format === "docx") {
    const tpl = gen.document_templates as unknown as { bucket_name?: string; storage_path?: string } | null;
    if (tpl?.bucket_name && tpl?.storage_path) {
      const { data: fileBlob } = await admin.storage.from(tpl.bucket_name).download(tpl.storage_path);
      if (fileBlob) {
        const arrayBuffer = await fileBlob.arrayBuffer();
        const zip = new PizZip(Buffer.from(arrayBuffer));
        const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
        doc.render((gen.input_values ?? {}) as Record<string, unknown>);
        const out = doc.getZip().generate({ type: "nodebuffer" });

        await logAuditEvent({
          actorUserId: session.userId,
          actorRole: "AVOCAT",
          action: "generation.exported_docx",
          entityType: "document_generation",
          entityId: gen.id,
          summary: `Export DOCX de ${gen.title}`,
        });

        return new NextResponse(new Uint8Array(out), {
          headers: {
            "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "Content-Disposition": `attachment; filename="${safeTitle}.docx"`,
          },
        });
      }
    }
    return NextResponse.json(
      { ok: false, message: "Aucun fichier modèle DOCX binaire n'est rattaché à cette génération. Utilisez l'export PDF." },
      { status: 404 }
    );
  }

  // Export PDF via pdf-lib (aucun Docker / binaire externe)
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 52;
  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  page.drawText("KABILA MUTEKE ARMEL — AVOCAT", {
    x: margin,
    y,
    size: 11,
    font: boldFont,
    color: rgb(0.06, 0.12, 0.2),
  });
  y -= 15;
  page.drawText("Barreau du Lualaba · Kolwezi, Lualaba — RDC", {
    x: margin,
    y,
    size: 9,
    font,
    color: rgb(0.39, 0.45, 0.55),
  });
  y -= 28;

  page.drawText(String(gen.title), {
    x: margin,
    y,
    size: 16,
    font: boldFont,
    color: rgb(0.06, 0.12, 0.2),
  });
  y -= 24;

  const content = String(gen.rendered_content || "").replace(/\r\n/g, "\n");
  const lines = content.split("\n");
  const maxChars = 88;

  for (const rawLine of lines) {
    const chunks = rawLine.length > maxChars
      ? rawLine.match(new RegExp(`.{1,${maxChars}}`, "g")) ?? [""]
      : [rawLine];

    for (const chunk of chunks) {
      if (y < margin + 30) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        y = pageHeight - margin;
      }
      page.drawText(chunk, {
        x: margin,
        y,
        size: 10.5,
        font,
        color: rgb(0.15, 0.2, 0.27),
      });
      y -= 15;
    }
  }

  const pdfBytes = await pdfDoc.save();

  await logAuditEvent({
    actorUserId: session.userId,
    actorRole: "AVOCAT",
    action: "generation.exported_pdf",
    entityType: "document_generation",
    entityId: gen.id,
    summary: `Export PDF de ${gen.title}`,
  });

  return new NextResponse(new Uint8Array(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeTitle}.pdf"`,
    },
  });
}
