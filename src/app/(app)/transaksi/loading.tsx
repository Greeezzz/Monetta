import { Bar, SkeletonPage, SkeletonRows, SkeletonTabs } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonTabs count={4} />
      <Bar className="mb-5 h-11 w-full max-w-md" />
      <SkeletonRows rows={8} title={false} />
    </SkeletonPage>
  );
}
