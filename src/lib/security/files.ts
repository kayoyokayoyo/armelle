import path from "node:path";

export const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  ".pdf",
  ".docx",
  ".doc",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".txt",
]);

export const ALLOWED_UPLOAD_MIMES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/plain",
]);

export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 Mo

export function sanitizeFilename(filename: string): string {
  const base = path.basename(filename);
  return base
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 120);
}

export function validateUploadedFile(file: File): { ok: true } | { ok: false; message: string } {
  if (!file || file.size <= 0) {
    return { ok: false, message: "Le fichier sélectionné est vide." };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { ok: false, message: "La taille du fichier dépasse la limite autorisée (20 Mo)." };
  }
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      message: `Extension non autorisée (${ext || "inconnue"}). Formats acceptés : PDF, DOCX, DOC, JPG, PNG, WEBP, TXT.`,
    };
  }
  if (file.type && !ALLOWED_UPLOAD_MIMES.has(file.type)) {
    return {
      ok: false,
      message: `Type MIME non autorisé (${file.type}).`,
    };
  }
  return { ok: true };
}
