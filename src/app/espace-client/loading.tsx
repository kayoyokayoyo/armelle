import {
  CardGridSkeleton,
  CaseListSkeleton,
  Skeleton,
  TableSkeleton,
} from "@/components/ui/loading";

export default function EspaceClientLoading() {
  return (
    <div
      className="space-y-5 sm:space-y-6"
      role="status"
      aria-label="Chargement de l'espace client"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-24" rounded="sm" />
          <Skeleton className="h-8 w-60" rounded="md" />
        </div>
        <Skeleton className="h-[42px] w-40" rounded="md" />
      </div>

      <CardGridSkeleton count={4} columns={4} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-8">
          <TableSkeleton rows={4} columns={4} />
        </div>
        <div className="lg:col-span-4">
          <CaseListSkeleton rows={3} />
        </div>
      </div>
    </div>
  );
}
