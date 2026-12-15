import { SkeletonFigures, SkeletonPage, SkeletonRows, SkeletonTabs } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonPage actions={false}>
      <SkeletonTabs count={4} />
      <SkeletonFigures />
      <SkeletonRows rows={5} />
    </SkeletonPage>
  );
}
