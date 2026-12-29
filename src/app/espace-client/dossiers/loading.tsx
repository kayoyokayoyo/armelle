import { ListSkeleton, Skeleton } from "@/components/ui/loading";

export default function ClientDossiersLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement de mes dossiers">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-24" rounded="sm" />
        <Skeleton className="h-7 w-48" rounded="md" />
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <ListSkeleton rows={5} />
      </div>
    </div>
  );
}
