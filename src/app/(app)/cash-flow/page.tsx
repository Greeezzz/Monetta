import type { Metadata } from "next";
import { CashFlowChart } from "@/components/dashboard/CashFlowChart";
import { PageHeader, Section, Tabs } from "@/components/ui";
import { getTransactions } from "@/lib/data";
import { today } from "@/lib/date";
import { cashFlowSeries, cashFlowStart, type Period } from "@/lib/finance";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Cash Flow" };

const PERIODS: Record<Period, { label: string; description: string }> = {
  harian: { label: "Harian", description: "14 hari terakhir" },
  mingguan: { label: "Mingguan", description: "8 minggu terakhir, mulai Senin" },
  bulanan: { label: "Bulanan", description: "6 bulan terakhir" },
};

const ROW = "grid grid-cols-3 gap-x-2 sm:grid-cols-[1.2fr_1fr_1fr_1fr]";

export default async function CashFlowPage({ searchParams }: PageProps<"/cash-flow">) {
  const { periode } = await searchParams;
  const period: Period = periode === "harian" || periode === "mingguan" ? periode : "bulanan";
  const now = today();
  const series = cashFlowSeries(
    await getTransactions({ from: cashFlowStart(period, now), to: now }),
    period,
    now,
  );
  const income = series.reduce((s, p) => s + p.income, 0);
  const expense = series.reduce((s, p) => s + p.expense, 0);
  const rows = [...[...series].reverse(), { key: "total", label: "Total", income, expense }];

  return (
    <>
      <PageHeader title="Cash Flow" description={`Pemasukan dan pengeluaran, ${PERIODS[period].description}.`} />
      <Tabs
        items={(Object.keys(PERIODS) as Period[]).map((key) => ({
          href: `/cash-flow?periode=${key}`,
          label: PERIODS[key].label,
          active: key === period,
        }))}
      />
      <Section title={`Uang masuk dan keluar per periode (${PERIODS[period].label.toLowerCase()})`}>
        <CashFlowChart data={series} />
      </Section>
      <Section title="Rincian" className="mt-8">
        <div className={`${ROW} border-b border-ink pb-2 text-right text-xs font-semibold text-muted`}>
          <span className="hidden text-left sm:block">Periode</span>
          <span>Masuk</span>
          <span>Keluar</span>
          <span>Selisih</span>
        </div>
        <ul className="divide-y divide-line">
          {rows.map((p) => (
            <li key={p.key} className={`${ROW} py-2.5 text-[11px] sm:text-sm ${p.key === "total" ? "border-t-2 border-ink font-bold" : ""}`}>
              <p className="col-span-3 mb-0.5 text-xs font-semibold sm:col-span-1 sm:mb-0 sm:text-sm">
                <span className="num">{p.label}</span>
              </p>
              <p className="num text-right whitespace-nowrap">{formatRupiah(p.income)}</p>
              <p className="num text-right whitespace-nowrap">{formatRupiah(p.expense)}</p>
              <p className="num text-right whitespace-nowrap">{formatRupiah(p.income - p.expense)}</p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
