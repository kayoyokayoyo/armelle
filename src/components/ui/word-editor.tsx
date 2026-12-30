"use client";

import * as React from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  ImagePlus,
  Indent,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  Outdent,
  Palette,
  PenLine,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table2,
  Underline,
  Undo2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface WordEditorProps {
  /** Nom du champ utilisé automatiquement avec FormData */
  name?: string;
  /** Contenu HTML contrôlé */
  value?: string;
  /** Contenu HTML initial (mode non contrôlé) */
  defaultValue?: string;
  /** Callback déclenché à chaque modification */
  onChange?: (html: string) => void;
  /** Texte d'indication lorsque l'éditeur est vide */
  placeholder?: string;
  /** Hauteur minimale de la feuille d'édition */
  minHeight?: string;
  /** Libellé affiché au-dessus de l'éditeur */
  label?: string;
  /** Désactive l'édition */
  disabled?: boolean;
  /** Classes supplémentaires */
  className?: string;
}

type EditorMode = "edit" | "preview" | "html";

const TEXT_COLORS = [
  { label: "Noir / Marine", value: "#122126" },
  { label: "Bleu institutionnel", value: "#1d5ca0" },
  { label: "Ardoise", value: "#475569" },
  { label: "Vert", value: "#1b6b4b" },
  { label: "Ambre", value: "#9a5b13" },
  { label: "Rouge", value: "#a12626" },
];

const HIGHLIGHT_COLORS = [
  { label: "Aucun", value: "transparent" },
  { label: "Bleu pâle", value: "#dbe9f8" },
  { label: "Jaune doux", value: "#fef3c7" },
  { label: "Vert pâle", value: "#dcfce7" },
  { label: "Rose pâle", value: "#fee2e2" },
];

function computeStats(html: string) {
  const plain = html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = plain ? plain.split(" ").length : 0;
  const chars = plain.length;
  const readingMinutes = Math.max(1, Math.ceil(words / 200));
  return { words, chars, readingMinutes };
}

function ToolbarButton({
  title,
  onClick,
  active = false,
  disabled = false,
  children,
}: {
  title: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active || undefined}
      disabled={disabled}
      onMouseDown={(e) => {
        // Préserve la sélection dans la zone éditable
        e.preventDefault();
      }}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-navy-950 disabled:cursor-not-allowed disabled:opacity-40",
        active && "bg-blue-100 text-gold-600 hover:bg-blue-100"
      )}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />;
}

export function WordEditor({
  name,
  value,
  defaultValue = "",
  onChange,
  placeholder = "Commencez à rédiger votre contenu ici…",
  minHeight = "340px",
  label,
  disabled = false,
  className,
}: WordEditorProps) {
  const isControlled = value !== undefined;
  const [internalHtml, setInternalHtml] = React.useState(defaultValue);
  const currentHtml = isControlled ? value : internalHtml;

  const [mode, setMode] = React.useState<EditorMode>("edit");
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [showTextColor, setShowTextColor] = React.useState(false);
  const [showHighlight, setShowHighlight] = React.useState(false);
  const [modalType, setModalType] = React.useState<"link" | "image" | null>(null);
  const [modalUrl, setModalUrl] = React.useState("");
  const [modalText, setModalText] = React.useState("");

  const editorRef = React.useRef<HTMLDivElement>(null);
  const savedRangeRef = React.useRef<Range | null>(null);

  // Synchronise le contenu externe lorsque la valeur change (reset de formulaire, chargement asynchrone)
  React.useEffect(() => {
    if (mode !== "edit" || !editorRef.current) return;
    if (editorRef.current.innerHTML !== currentHtml) {
      editorRef.current.innerHTML = currentHtml;
    }
  }, [currentHtml, mode]);

  // Ferme le plein écran avec Échap
  React.useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  const emitChange = React.useCallback(
    (nextHtml: string) => {
      if (!isControlled) {
        setInternalHtml(nextHtml);
      }
      onChange?.(nextHtml);
    },
    [isControlled, onChange]
  );

  const exec = React.useCallback(
    (command: string, commandValue?: string) => {
      if (disabled || mode !== "edit") return;
      editorRef.current?.focus();
      document.execCommand(command, false, commandValue);
      if (editorRef.current) {
        emitChange(editorRef.current.innerHTML);
      }
    },
    [disabled, emitChange, mode]
  );

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const openModal = (type: "link" | "image") => {
    saveSelection();
    const selText = window.getSelection()?.toString() ?? "";
    setModalUrl("");
    setModalText(selText);
    setModalType(type);
  };

  const confirmModal = () => {
    const url = modalUrl.trim();
    if (!url) {
      setModalType(null);
      return;
    }
    editorRef.current?.focus();
    restoreSelection();
    if (modalType === "link") {
      if (modalText.trim()) {
        const safeUrl = url.replace(/"/g, "&quot;");
        const safeText = modalText
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
        document.execCommand(
          "insertHTML",
          false,
          `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeText}</a>`
        );
      } else {
        document.execCommand("createLink", false, url);
      }
    } else if (modalType === "image") {
      const safeUrl = url.replace(/"/g, "&quot;");
      const safeAlt = (modalText.trim() || "Illustration").replace(/"/g, "&quot;");
      document.execCommand(
        "insertHTML",
        false,
        `<img src="${safeUrl}" alt="${safeAlt}" style="max-width:100%;height:auto;border-radius:12px;margin:1rem 0;" />`
      );
    }
    if (editorRef.current) {
      emitChange(editorRef.current.innerHTML);
    }
    setModalType(null);
  };

  const insertTable = () => {
    exec(
      "insertHTML",
      `<table style="width:100%;border-collapse:collapse;margin:1rem 0;"><thead><tr><th style="border:1px solid #cbd5e1;padding:8px 12px;background:#f4f7fa;text-align:left;">Colonne 1</th><th style="border:1px solid #cbd5e1;padding:8px 12px;background:#f4f7fa;text-align:left;">Colonne 2</th><th style="border:1px solid #cbd5e1;padding:8px 12px;background:#f4f7fa;text-align:left;">Colonne 3</th></tr></thead><tbody><tr><td style="border:1px solid #cbd5e1;padding:8px 12px;">&nbsp;</td><td style="border:1px solid #cbd5e1;padding:8px 12px;">&nbsp;</td><td style="border:1px solid #cbd5e1;padding:8px 12px;">&nbsp;</td></tr><tr><td style="border:1px solid #cbd5e1;padding:8px 12px;">&nbsp;</td><td style="border:1px solid #cbd5e1;padding:8px 12px;">&nbsp;</td><td style="border:1px solid #cbd5e1;padding:8px 12px;">&nbsp;</td></tr></tbody></table><p><br/></p>`
    );
  };

  const stats = React.useMemo(() => computeStats(currentHtml), [currentHtml]);
  const isEmpty = stats.words === 0 && !/<img|<table|<hr/i.test(currentHtml);

  return (
    <div
      className={cn(
        "flex flex-col",
        isFullscreen
          ? "fixed inset-0 z-50 bg-[#f4f7fa] p-4 sm:p-6"
          : "w-full",
        className
      )}
    >
      {label && (
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-950">
          {label}
        </label>
      )}

      {name && <input type="hidden" name={name} value={currentHtml} />}

      <div
        className={cn(
          "flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-[0_4px_20px_rgba(18,33,38,0.05)] focus-within:border-gold-500 focus-within:ring-2 focus-within:ring-gold-500/15",
          isFullscreen && "h-full"
        )}
      >
        {/* Barre supérieure façon ruban Word */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#F4F7FA] px-3 py-2">
          <div className="flex flex-wrap items-center gap-0.5">
            {/* Historique */}
            <ToolbarButton
              title="Annuler (Ctrl+Z)"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("undo")}
            >
              <Undo2 className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Rétablir (Ctrl+Y)"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("redo")}
            >
              <Redo2 className="h-4 w-4" />
            </ToolbarButton>

            <ToolbarDivider />

            {/* Titres & paragraphe */}
            <ToolbarButton
              title="Paragraphe normal"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("formatBlock", "P")}
            >
              <span className="text-[0.7rem] font-bold">P</span>
            </ToolbarButton>
            <ToolbarButton
              title="Titre 1"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("formatBlock", "H1")}
            >
              <Heading1 className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Titre 2"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("formatBlock", "H2")}
            >
              <Heading2 className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Titre 3"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("formatBlock", "H3")}
            >
              <Heading3 className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Citation"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("formatBlock", "BLOCKQUOTE")}
            >
              <Quote className="h-4 w-4" />
            </ToolbarButton>

            <ToolbarDivider />

            {/* Mise en forme */}
            <ToolbarButton
              title="Gras (Ctrl+B)"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("bold")}
            >
              <Bold className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Italique (Ctrl+I)"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("italic")}
            >
              <Italic className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Souligné (Ctrl+U)"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("underline")}
            >
              <Underline className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Barré"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("strikeThrough")}
            >
              <Strikethrough className="h-4 w-4" />
            </ToolbarButton>

            {/* Couleur du texte */}
            <div className="relative">
              <ToolbarButton
                title="Couleur du texte"
                disabled={disabled || mode !== "edit"}
                active={showTextColor}
                onClick={() => {
                  setShowHighlight(false);
                  setShowTextColor((prev) => !prev);
                }}
              >
                <Palette className="h-4 w-4" />
              </ToolbarButton>
              {showTextColor && (
                <div className="absolute left-0 top-10 z-20 flex gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                  {TEXT_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      title={c.label}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        exec("foreColor", c.value);
                        setShowTextColor(false);
                      }}
                      className="h-6 w-6 rounded-full border border-slate-200 transition-transform hover:scale-110"
                      style={{ backgroundColor: c.value }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Surlignage */}
            <div className="relative">
              <ToolbarButton
                title="Surligner"
                disabled={disabled || mode !== "edit"}
                active={showHighlight}
                onClick={() => {
                  setShowTextColor(false);
                  setShowHighlight((prev) => !prev);
                }}
              >
                <Highlighter className="h-4 w-4" />
              </ToolbarButton>
              {showHighlight && (
                <div className="absolute left-0 top-10 z-20 flex gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                  {HIGHLIGHT_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      title={c.label}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        exec("hiliteColor", c.value);
                        setShowHighlight(false);
                      }}
                      className="h-6 w-6 rounded-full border border-slate-300 transition-transform hover:scale-110"
                      style={{
                        backgroundColor:
                          c.value === "transparent" ? "#ffffff" : c.value,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            <ToolbarDivider />

            {/* Alignements */}
            <ToolbarButton
              title="Aligner à gauche"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("justifyLeft")}
            >
              <AlignLeft className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Centrer"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("justifyCenter")}
            >
              <AlignCenter className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Aligner à droite"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("justifyRight")}
            >
              <AlignRight className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Justifier"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("justifyFull")}
            >
              <AlignJustify className="h-4 w-4" />
            </ToolbarButton>

            <ToolbarDivider />

            {/* Listes & retraits */}
            <ToolbarButton
              title="Liste à puces"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("insertUnorderedList")}
            >
              <List className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Liste numérotée"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("insertOrderedList")}
            >
              <ListOrdered className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Diminuer le retrait"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("outdent")}
            >
              <Outdent className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Augmenter le retrait"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("indent")}
            >
              <Indent className="h-4 w-4" />
            </ToolbarButton>

            <ToolbarDivider />

            {/* Insertions */}
            <ToolbarButton
              title="Insérer un lien"
              disabled={disabled || mode !== "edit"}
              onClick={() => openModal("link")}
            >
              <Link2 className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Insérer une image (URL)"
              disabled={disabled || mode !== "edit"}
              onClick={() => openModal("image")}
            >
              <ImagePlus className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Insérer un tableau"
              disabled={disabled || mode !== "edit"}
              onClick={insertTable}
            >
              <Table2 className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Ligne de séparation"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("insertHorizontalRule")}
            >
              <Minus className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              title="Effacer la mise en forme"
              disabled={disabled || mode !== "edit"}
              onClick={() => exec("removeFormat")}
            >
              <RemoveFormatting className="h-4 w-4" />
            </ToolbarButton>
          </div>

          {/* Modes de vue & plein écran */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[0.7rem] font-semibold transition-colors",
                mode === "edit"
                  ? "bg-navy-950 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              <PenLine className="h-3 w-3" aria-hidden="true" />
              <span>Édition</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[0.7rem] font-semibold transition-colors",
                mode === "preview"
                  ? "bg-navy-950 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              <span>Aperçu</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("html")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[0.7rem] font-semibold transition-colors",
                mode === "html"
                  ? "bg-navy-950 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              <Code2 className="h-3 w-3" aria-hidden="true" />
              <span>HTML</span>
            </button>
            <span className="mx-0.5 h-4 w-px bg-slate-200" aria-hidden="true" />
            <button
              type="button"
              title={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-navy-950"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Modale légère d'insertion de lien ou d'image */}
        {modalType && (
          <div className="flex flex-wrap items-center gap-2 border-b border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs">
            <span className="font-semibold text-navy-950">
              {modalType === "link" ? "Insérer un lien" : "Insérer une image"}
            </span>
            <input
              type="url"
              value={modalUrl}
              onChange={(e) => setModalUrl(e.target.value)}
              placeholder={
                modalType === "link"
                  ? "https://exemple.com"
                  : "https://exemple.com/image.jpg"
              }
              className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-navy-950 focus:border-gold-500 focus:outline-none"
            />
            <input
              type="text"
              value={modalText}
              onChange={(e) => setModalText(e.target.value)}
              placeholder={
                modalType === "link" ? "Texte du lien" : "Texte alternatif"
              }
              className="min-w-[160px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-navy-950 focus:border-gold-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={confirmModal}
              className="rounded-lg bg-gold-500 px-3 py-1.5 font-semibold text-white hover:bg-gold-600"
            >
              Insérer
            </button>
            <button
              type="button"
              onClick={() => setModalType(null)}
              aria-label="Fermer"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Zone de rédaction façon feuille Word */}
        <div
          className={cn(
            "flex-1 overflow-y-auto bg-[#f4f7fa] p-4 sm:p-6",
            isFullscreen && "min-h-0"
          )}
        >
          {mode === "edit" && (
            <div className="relative mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              {isEmpty && (
                <p className="pointer-events-none absolute left-6 top-6 text-sm text-slate-400 sm:left-8 sm:top-8">
                  {placeholder}
                </p>
              )}
              <div
                ref={editorRef}
                contentEditable={!disabled}
                suppressContentEditableWarning
                onInput={(e) => emitChange(e.currentTarget.innerHTML)}
                onBlur={(e) => emitChange(e.currentTarget.innerHTML)}
                style={{ minHeight }}
                className="prose-editorial max-w-none text-sm sm:text-[0.95rem] leading-relaxed text-navy-950 focus:outline-none [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:my-4 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:my-3 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-gold-500 [&_blockquote]:bg-[#f4f7fa] [&_blockquote]:pl-4 [&_blockquote]:py-2 [&_blockquote]:my-4 [&_a]:text-gold-600 [&_a]:underline"
              />
            </div>
          )}

          {mode === "preview" && (
            <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              {isEmpty ? (
                <p className="text-sm italic text-slate-400">
                  Aucun contenu à prévisualiser.
                </p>
              ) : (
                <div
                  style={{ minHeight }}
                  className="prose-editorial max-w-none text-sm sm:text-[0.95rem] leading-relaxed text-navy-950 [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:my-4 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:my-3 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-gold-500 [&_blockquote]:bg-[#f4f7fa] [&_blockquote]:pl-4 [&_blockquote]:py-2 [&_blockquote]:my-4 [&_a]:text-gold-600 [&_a]:underline"
                  dangerouslySetInnerHTML={{ __html: currentHtml }}
                />
              )}
            </div>
          )}

          {mode === "html" && (
            <textarea
              value={currentHtml}
              onChange={(e) => emitChange(e.target.value)}
              disabled={disabled}
              style={{ minHeight }}
              aria-label="Code source HTML"
              className="mx-auto block w-full max-w-4xl rounded-xl border border-slate-200 bg-navy-950 p-5 font-mono text-xs leading-relaxed text-slate-100 focus:border-gold-500 focus:outline-none"
            />
          )}
        </div>

        {/* Barre d'état inférieure */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-[#F4F7FA] px-4 py-2 text-[0.7rem] font-medium text-slate-500">
          <div className="flex items-center gap-4">
            <span>{stats.words} mot{stats.words > 1 ? "s" : ""}</span>
            <span>{stats.chars} caractère{stats.chars > 1 ? "s" : ""}</span>
            <span>~{stats.readingMinutes} min de lecture</span>
          </div>
          <span className="uppercase tracking-wider text-slate-400">
            {mode === "edit"
              ? "Mode édition"
              : mode === "preview"
              ? "Mode aperçu"
              : "Source HTML"}
          </span>
        </div>
      </div>
    </div>
  );
}
