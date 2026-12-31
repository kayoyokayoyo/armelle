import { FormSkeleton, Skeleton, TableSkeleton } from "@/components/ui/loading";

export default function DocumentsLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement des documents">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-20" rounded="sm" />
        <Skeleton className="h-8 w-44" rounded="md" />
      </div>
      <FormSkeleton fields={2} />
      <TableSkeleton rows={5} columns={5} />
    </div>
  );
}
