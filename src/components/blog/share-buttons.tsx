"use client";

import { useState } from "react";
import { Check, Link as LinkIcon, Share2 } from "lucide-react";

interface ShareButtonsProps {
  title: string;
  url: string;
}

export function ShareButtons({ title, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const mailUrl = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-stone-500 mr-2">
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        Partager
      </span>
      <a
        href={linkedInUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="border border-navy-950/15 px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-navy-900 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-ivory-50"
      >
        LinkedIn
      </a>
      <a
        href={mailUrl}
        className="border border-navy-950/15 px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-navy-900 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-ivory-50"
      >
        Email
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 border border-navy-950/15 px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-navy-900 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-ivory-50"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Lien copié
          </>
        ) : (
          <>
            <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Copier le lien
          </>
        )}
      </button>
    </div>
  );
}
