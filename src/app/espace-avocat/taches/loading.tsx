import { CaseListSkeleton, FormSkeleton, Skeleton } from "@/components/ui/loading";

export default function TasksLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement des tâches">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-24" rounded="sm" />
        <Skeleton className="h-8 w-52" rounded="md" />
      </div>
      <FormSkeleton fields={2} />
      <CaseListSkeleton rows={5} />
    </div>
  );
}
