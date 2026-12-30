import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const FILE_TYPES = {
  "image/jpeg": { extension: "jpg", signature: (buffer: Buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff },
  "image/png": { extension: "png", signature: (buffer: Buffer) => buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  "image/webp": { extension: "webp", signature: (buffer: Buffer) => buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP" },
} as const;

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session || session.accountStatus !== "active" || session.role !== "AVOCAT") {
    return NextResponse.json({ ok: false, message: "Accès réservé à l'avocat." }, { status: 403 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Stockage non configuré." }, { status: 503 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, message: "Aucune image fournie." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ ok: false, message: "L'image doit peser au maximum 8 Mo." }, { status: 422 });
  }

  const fileType = FILE_TYPES[file.type as keyof typeof FILE_TYPES];
  if (!fileType) {
    return NextResponse.json({ ok: false, message: "Format refusé. Utilisez JPG, PNG ou WebP." }, { status: 422 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!fileType.signature(buffer)) {
    return NextResponse.json({ ok: false, message: "Le contenu du fichier ne correspond pas à son format." }, { status: 422 });
  }

  const path = `${session.userId}/${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${fileType.extension}`;
  const { error } = await admin.storage.from("blog-covers").upload(path, buffer, {
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }

  const { data } = admin.storage.from("blog-covers").getPublicUrl(path);
  return NextResponse.json({ ok: true, url: data.publicUrl });
}
