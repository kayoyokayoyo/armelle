import Link from "next/link";
import { WifiOff } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Hors ligne",
  description: "Vous êtes actuellement hors ligne.",
  path: "/offline",
});

export default function OfflinePage() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#F6F8FB] px-5 pt-[76px] py-16">
      <div className="w-full max-w-md rounded-2xl border border-[#E3E8F0] bg-white p-8 text-center shadow-[0_8px_28px_rgba(14,30,56,0.05)] sm:p-10">
        <span
          aria-hidden="true"
          className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#C5A467]/40 bg-[#F6F8FB] text-[#0E1E38]"
        >
          <WifiOff className="h-6 w-6" />
        </span>

        <h1 className="font-display mt-5 text-2xl font-bold text-[#0E1E38]">
          Connexion interrompue
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#5B677B]">
          Vous semblez actuellement hors ligne. Vérifiez votre connexion Internet
          puis réessayez pour accéder aux services de KMA Légal.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <Link href="/" className="btn-brand w-full">
            Réessayer
          </Link>
        </div>
      </div>
    </div>
  );
}
