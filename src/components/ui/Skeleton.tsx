import type { ReactNode } from "react";

// Kotak statis tanpa animasi berat: denyut pelan hanya untuk yang tidak mematikan animasi.
export const Bar = ({ className = "" }: { className?: string }) => (
  <div aria-hidden className={`bg-line motion-safe:animate-pulse ${className}`} />
);

/** Kerangka halaman: judul + aksi, lalu isi. Tinggi header sama dengan PageHeader asli. */
export function SkeletonPage({ actions = true, children }: { actions?: boolean; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Memuat…</span>
      <div className="mb-6 flex items-end justify-between gap-4 border-b border-ink pb-4">
        <div className="space-y-2">
          <Bar className="h-8 w-40 sm:w-52" />
          <Bar className="h-4 w-56 sm:w-72" />
        </div>
        {actions && <Bar className="h-11 w-28 sm:w-40" />}
      </div>
      {children}
    </div>
  );
}

export function SkeletonFigures({ count = 3 }: { count?: number }) {
  return (
    <div className="mb-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-2">
          <Bar className="h-3 w-24" />
          <Bar className="h-8 w-32 sm:w-40" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({ rows = 6, title = true }: { rows?: number; title?: boolean }) {
  return (
    <div className="border-t border-ink pt-3">
      {title && <Bar className="mb-3 h-5 w-44" />}
      <div className="divide-y divide-line">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 py-3.5">
            <div className="space-y-2">
              <Bar className="h-4 w-36 sm:w-52" />
              <Bar className="h-3 w-24" />
            </div>
            <Bar className="h-4 w-20 sm:w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}

export const SkeletonTabs = ({ count = 3 }: { count?: number }) => (
  <div className="mb-5 flex gap-6">
    {Array.from({ length: count }, (_, i) => (
      <Bar key={i} className="my-3 h-4 w-16 sm:w-20" />
    ))}
  </div>
);

export const SkeletonChart = () => (
  <div className="border-t border-ink pt-3">
    <Bar className="mb-3 h-5 w-48" />
    <Bar className="h-60 w-full sm:h-72" />
  </div>
);
