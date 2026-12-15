import { Bar, SkeletonFigures, SkeletonPage, SkeletonRows } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonFigures />
      <div className="grid gap-x-10 gap-y-8 xl:grid-cols-2">
        <div className="border-t border-ink pt-3">
          <Bar className="mb-3 h-5 w-44" />
          <Bar className="mb-4 h-7 w-full" />
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <Bar key={i} className="h-4 w-full" />
            ))}
          </div>
        </div>
        <SkeletonRows rows={5} />
      </div>
    </SkeletonPage>
  );
}
