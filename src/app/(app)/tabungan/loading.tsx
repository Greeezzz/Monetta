import { Bar, SkeletonPage } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <div className="divide-y divide-line border-t border-ink">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-3 py-4">
            <Bar className="h-5 w-32" />
            <Bar className="h-1.5 w-full" />
            <Bar className="h-4 w-48" />
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}
