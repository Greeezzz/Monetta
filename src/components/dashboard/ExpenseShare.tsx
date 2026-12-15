"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/ui/ChartTooltip";
import { CATEGORY_COLORS, type ExpenseCategory } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";

/** Jawab satu pertanyaan: pengeluaran bulan ini terbagi ke kategori apa saja, dan berapa porsinya? */
export function ExpenseShare({ data }: { data: { category: ExpenseCategory; total: number }[] }) {
  const total = data.reduce((sum, d) => sum + d.total, 0);
  const row = { name: "Pengeluaran", ...Object.fromEntries(data.map((d) => [d.category, d.total])) };

  return (
    <div>
      {/* Strip porsi hanya pelengkap hover; semua nilainya sudah ada di daftar di bawah. */}
      <div className="h-8" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart layout="vertical" data={[row]} stackOffset="expand" margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <XAxis type="number" hide domain={[0, 1]} />
            <YAxis type="category" dataKey="name" hide />
            <Tooltip content={ChartTooltip} cursor={false} allowEscapeViewBox={{ x: false, y: true }} />
            {data.map((d) => (
              <Bar
                key={d.category}
                dataKey={d.category}
                name={d.category}
                stackId="share"
                fill={CATEGORY_COLORS[d.category]}
                stroke="#f8f7f2"
                strokeWidth={2}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 divide-y divide-line text-sm">
        {data.map((d) => (
          <li key={d.category} className="flex items-center gap-3 py-2.5">
            <span aria-hidden className="size-2.5 shrink-0" style={{ background: CATEGORY_COLORS[d.category] }} />
            <span className="flex-1">{d.category}</span>
            <span className="num font-medium whitespace-nowrap">{formatRupiah(d.total)}</span>
            <span className="num w-11 text-right text-xs text-muted">{Math.round((d.total / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
