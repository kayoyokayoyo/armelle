import { CaseListSkeleton, Skeleton } from "@/components/ui/loading";

export default function ClientAppointmentsLoading() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-label="Chargement des rendez-vous"
    >
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-20" rounded="sm" />
        <Skeleton className="h-8 w-48" rounded="md" />
      </div>
      <CaseListSkeleton rows={4} />
    </div>
  );
}
