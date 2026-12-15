"use client";

import type { TooltipContentProps } from "recharts";
import { formatRupiah } from "@/lib/format";

/** Tooltip datar: kotak putih bergaris tinta, sudut tajam, nominal selalu Rupiah. */
export function ChartTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-ink bg-white px-3 py-2 text-xs text-ink">
      {label !== undefined && label !== "" && <p className="mb-1 font-semibold">{label}</p>}
      <ul className="space-y-1">
        {payload.map((p) => (
          <li key={String(p.dataKey)} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 shrink-0" style={{ background: p.color }} />
            <span className="flex-1">{p.name}</span>
            <span className="num font-medium">{formatRupiah(Number(p.value))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
