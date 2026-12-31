import { Skeleton, TableSkeleton } from "@/components/ui/loading";

export default function ConsultationsLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement des consultations">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-20" rounded="sm" />
        <Skeleton className="h-8 w-48" rounded="md" />
      </div>
      <TableSkeleton rows={6} columns={5} />
    </div>
  );
}
