import {
  CaseListSkeleton,
  ChartSkeleton,
  DashboardSkeleton,
} from "@/components/ui/loading";

export default function EspaceAvocatLoading() {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <DashboardSkeleton statCount={4} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartSkeleton />
        <CaseListSkeleton rows={4} />
      </div>
    </div>
  );
}
