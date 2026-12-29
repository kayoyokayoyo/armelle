import { Skeleton, TableSkeleton } from "@/components/ui/loading";

export default function ClientDocumentsLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement de mes documents">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-24" rounded="sm" />
        <Skeleton className="h-7 w-48" rounded="md" />
      </div>
      <TableSkeleton rows={5} columns={4} />
    </div>
  );
}
