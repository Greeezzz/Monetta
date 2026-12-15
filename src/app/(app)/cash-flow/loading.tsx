import { SkeletonChart, SkeletonPage, SkeletonRows, SkeletonTabs } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonPage actions={false}>
      <SkeletonTabs />
      <SkeletonChart />
      <div className="mt-8">
        <SkeletonRows rows={5} title={false} />
      </div>
    </SkeletonPage>
  );
}
