import { MessageCircle } from "lucide-react";
import { INSTITUTIONAL_DETAILS } from "@/content/site";

/**
 * Bouton WhatsApp flottant discret.
 * S'affiche uniquement si un numéro WhatsApp officiel confirmé est configuré.
 */
export function WhatsAppFloat() {
  if (!INSTITUTIONAL_DETAILS.whatsapp.confirmed || !INSTITUTIONAL_DETAILS.whatsapp.value) {
    return null;
  }

  const digits = INSTITUTIONAL_DETAILS.whatsapp.value.replace(/\D/g, "");
  if (!digits) return null;

  return (
    <a
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter KMA Légal sur WhatsApp"
      className="fixed right-5 bottom-5 z-40 inline-flex h-13 w-13 items-center justify-center rounded-full border border-[#C5A467]/60 bg-[#0E1E38] text-[#C5A467] shadow-[0_8px_24px_rgba(16,27,50,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#162B4D] hover:text-[#E3CFA3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#204A87]"
    >
      <MessageCircle className="h-6 w-6" aria-hidden="true" />
    </a>
  );
}
