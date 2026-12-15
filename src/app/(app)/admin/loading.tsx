import { Bar, SkeletonPage, SkeletonRows } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonPage actions={false}>
      <Bar className="mb-5 h-11 w-full max-w-md" />
      <SkeletonRows rows={5} title={false} />
    </SkeletonPage>
  );
}
