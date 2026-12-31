import {
  CaseListSkeleton,
  MessagesSkeleton,
  Skeleton,
} from "@/components/ui/loading";

export default function ClientMessagerieLoading() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-label="Chargement de la messagerie"
    >
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-20" rounded="sm" />
        <Skeleton className="h-8 w-44" rounded="md" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <CaseListSkeleton rows={4} />
        </div>
        <div className="lg:col-span-8">
          <MessagesSkeleton />
        </div>
      </div>
    </div>
  );
}
