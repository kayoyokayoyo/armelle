import {
  CardGridSkeleton,
  CaseListSkeleton,
  ChartSkeleton,
  Skeleton,
} from "@/components/ui/loading";

export default function EspaceAvocatLoading() {
  return (
    <div
      className="space-y-5 sm:space-y-6"
      role="status"
      aria-label="Chargement du tableau de bord"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" rounded="sm" />
          <Skeleton className="h-8 w-64" rounded="md" />
        </div>
        <div className="flex gap-2.5">
          <Skeleton className="h-[42px] w-36" rounded="md" />
          <Skeleton className="h-[42px] w-36" rounded="md" />
        </div>
      </div>

      <CardGridSkeleton count={4} columns={4} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-5 lg:col-span-8 lg:space-y-6">
          <CaseListSkeleton rows={5} />
          <CaseListSkeleton rows={4} />
        </div>
        <div className="space-y-5 lg:col-span-4 lg:space-y-6">
          <ChartSkeleton />
          <div className="rounded-xl border border-[#E4EAF1] bg-white p-5">
            <Skeleton className="mb-4 h-4 w-32" rounded="sm" />
            <div className="grid grid-cols-3 gap-2.5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="h-20 w-full" rounded="xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
