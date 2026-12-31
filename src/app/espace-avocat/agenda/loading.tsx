import { CaseListSkeleton, FormSkeleton, Skeleton } from "@/components/ui/loading";

export default function AgendaLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement de l'agenda">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-24" rounded="sm" />
        <Skeleton className="h-8 w-56" rounded="md" />
      </div>
      <FormSkeleton fields={2} />
      <CaseListSkeleton rows={4} />
    </div>
  );
}
