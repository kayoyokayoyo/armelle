import { FormSkeleton, ProfileSkeleton, Skeleton } from "@/components/ui/loading";

export default function ParametresLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement des paramètres">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-24" rounded="sm" />
        <Skeleton className="h-8 w-52" rounded="md" />
      </div>
      <ProfileSkeleton />
      <FormSkeleton fields={3} />
    </div>
  );
}
