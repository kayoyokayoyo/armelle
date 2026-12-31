import { CaseListSkeleton, Skeleton } from "@/components/ui/loading";

export default function ActualitesLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement des actualités">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-24" rounded="sm" />
          <Skeleton className="h-8 w-44" rounded="md" />
        </div>
        <Skeleton className="h-[42px] w-44" rounded="md" />
      </div>
      <CaseListSkeleton rows={5} />
    </div>
  );
}
