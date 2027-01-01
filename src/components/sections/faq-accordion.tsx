"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";

const FAQ_ITEMS = [
  {
    question: "Comment demander une consultation ?",
    answer:
      "Remplissez le formulaire de demande de consultation en précisant votre nom, vos coordonnées, le domaine concerné et une synthèse de votre situation. Un numéro de suivi vous est remis immédiatement pour suivre l'avancement de l'examen préalable.",
  },
  {
    question: "Quels sont les domaines d'intervention ?",
    answer:
      "KMA Légal intervient dans sept domaines juridiques de référence : droit pénal, droit civil, droit du travail, droit minier, droit des affaires, droit de la famille et droit médical. Chaque dossier fait l'objet d'une analyse individuelle avant toute prise en charge.",
  },
  {
    question: "Comment sont déterminés les honoraires ?",
    answer:
      "Aucun tarif standard n'est affiché en ligne. Les honoraires et modalités d'intervention (en présentiel, par téléphone ou à distance selon accord) sont communiqués de manière transparente après l'examen préalable de votre demande.",
  },
  {
    question: "Comment contacter KMA Légal ?",
    answer:
      "Vous pouvez utiliser la page Contact pour adresser un message synthétique ou écrire directement à l'adresse électronique officielle indiquée sur le site. Les demandes sont traitées avec discrétion et dans le respect du secret professionnel.",
  },
] as const;

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReduced = useReducedMotion();

  return (
    <div className="space-y-3">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className={`overflow-hidden rounded-xl border bg-white transition-all duration-200 ${
              isOpen
                ? "border-[#2E68A6]/60 shadow-[0_8px_24px_rgba(18,33,38,0.05)]"
                : "border-[#E4EAF1] shadow-[0_2px_8px_rgba(18,33,38,0.02)] hover:border-[#CFD9E4]"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${idx}`}
              id={`faq-trigger-${idx}`}
              className="flex min-h-[64px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F4F7FA]/55 sm:px-6"
            >
              <span className="font-display text-base font-bold text-[#122126] sm:text-lg">
                {item.question}
              </span>
              <span
                aria-hidden="true"
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-250 ${
                  isOpen
                    ? "rotate-45 border-[#122126] bg-[#122126] text-[#2E68A6]"
                    : "border-[#E4EAF1] bg-[#F4F7FA] text-[#18293A]"
                }`}
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-panel-${idx}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${idx}`}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
                  animate={prefersReduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-[#E4EAF1]/70 px-5 pt-4 pb-5 text-sm leading-relaxed text-[#4A5A6B] sm:px-6 sm:text-[0.9375rem]">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
