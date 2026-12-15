"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "@/components/ui/ChartTooltip";
import { FLOW_COLORS } from "@/lib/constants";
import type { FlowPoint } from "@/lib/finance";
import { formatShort } from "@/lib/format";

const TICK = { fontSize: 11, fill: "#586761", fontFamily: "var(--font-plex-mono), monospace" };

export function CashFlowChart({ data }: { data: FlowPoint[] }) {
  return (
    <div>
      <ul className="mb-3 flex gap-5 text-xs">
        {[
          ["Pemasukan", FLOW_COLORS.income],
          ["Pengeluaran", FLOW_COLORS.expense],
        ].map(([name, color]) => (
          <li key={name} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5" style={{ background: color }} />
            {name}
          </li>
        ))}
      </ul>
      <div className="h-64 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#dcdacd" strokeWidth={1} />
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: "#13221d" }} tick={TICK} minTickGap={8} />
            <YAxis tickLine={false} axisLine={false} tick={TICK} tickFormatter={formatShort} width={56} />
            <Tooltip content={ChartTooltip} cursor={{ fill: "#13221d", fillOpacity: 0.06 }} />
            <Bar dataKey="income" name="Pemasukan" fill={FLOW_COLORS.income} maxBarSize={22} isAnimationActive={false} />
            <Bar dataKey="expense" name="Pengeluaran" fill={FLOW_COLORS.expense} maxBarSize={22} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
