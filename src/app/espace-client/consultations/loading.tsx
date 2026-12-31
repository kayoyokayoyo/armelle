import { CaseListSkeleton, FormSkeleton, Skeleton } from "@/components/ui/loading";

export default function ClientConsultationsLoading() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-label="Chargement des consultations"
    >
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-20" rounded="sm" />
        <Skeleton className="h-8 w-48" rounded="md" />
      </div>
      <FormSkeleton fields={3} />
      <CaseListSkeleton rows={3} />
    </div>
  );
}
