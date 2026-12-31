import {
  ClientDocumentsSkeleton,
  ClientTimelineSkeleton,
  Skeleton,
} from "@/components/ui/loading";

export default function ClientCaseDetailLoading() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-label="Chargement du dossier"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" rounded="sm" />
          <Skeleton className="h-8 w-64" rounded="md" />
        </div>
        <Skeleton className="h-8 w-28" rounded="md" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ClientTimelineSkeleton steps={4} />
        </div>
        <div className="lg:col-span-4">
          <ClientDocumentsSkeleton rows={3} />
        </div>
      </div>
    </div>
  );
}
