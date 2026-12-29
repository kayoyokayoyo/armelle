import { FormSkeleton, Skeleton } from "@/components/ui/loading";

export default function ClientProfilLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement du profil">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-24" rounded="sm" />
        <Skeleton className="h-7 w-40" rounded="md" />
      </div>
      <FormSkeleton fields={5} />
    </div>
  );
}
