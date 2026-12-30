import {
  ClientDocumentsSkeleton,
  ClientTimelineSkeleton,
  MessagesSkeleton,
  ProfileSkeleton,
} from "@/components/ui/loading";

export default function EspaceClientLoading() {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <ProfileSkeleton />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ClientTimelineSkeleton steps={3} />
        <ClientDocumentsSkeleton rows={3} />
      </div>
      <MessagesSkeleton />
    </div>
  );
}
