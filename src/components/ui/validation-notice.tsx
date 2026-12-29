import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface ValidationNoticeProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function ValidationNotice({
  title = "Information à confirmer avant publication définitive",
  children,
  className,
}: ValidationNoticeProps) {
  return (
    <aside
      role="note"
      className={cn(
        "rounded-lg border border-blue-200/80 bg-[#f4f7fa] px-5 py-4 text-sm leading-relaxed text-slate-700",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
        <div>
          <p className="font-semibold text-navy-950">{title}</p>
          <div className="mt-1 text-slate-600">{children}</div>
        </div>
      </div>
    </aside>
  );
}
