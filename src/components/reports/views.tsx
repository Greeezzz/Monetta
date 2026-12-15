import { Figure, ProgressBar, Section } from "@/components/ui";
import { formatDate, formatMonth } from "@/lib/date";
import { totals, type analyze, type budgetUsage, type healthScore, type recommendBudget } from "@/lib/finance";
import { formatRupiah } from "@/lib/format";
import type { Transaction } from "@/lib/types";

// Tampilan murni: dipakai untuk data asli maupun data contoh di paywall.

const change = (current: number, previous: number) => {
  if (previous === 0) return current === 0 ? "-" : "Baru";
  const percent = Math.round(((current - previous) / previous) * 100);
  return `${percent > 0 ? "+" : ""}${percent}%`;
};

export function AnalysisView({ data }: { data: ReturnType<typeof analyze> }) {
  const { biggest, mostFrequent, comparison, currentTotal, previousTotal } = data;
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
        <Figure
          label="Pengeluaran terbesar"
          value={biggest?.category ?? "-"}
          note={biggest ? formatRupiah(biggest.total) : "Belum ada pengeluaran"}
          size="text-lg sm:text-xl"
        />
        <Figure
          label="Paling sering"
          value={mostFrequent?.category ?? "-"}
          note={mostFrequent ? `${mostFrequent.count} transaksi` : undefined}
          size="text-lg sm:text-xl"
        />
        <div className="col-span-2 sm:col-span-1">
          <Figure
            label="Dibanding bulan lalu"
            value={change(currentTotal, previousTotal)}
            note={`${formatRupiah(currentTotal)} vs ${formatRupiah(previousTotal)}`}
            size="text-lg sm:text-xl"
          />
        </div>
      </div>
      <Section title="Per kategori">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted">
              <tr className="border-b border-ink">
                <th className="py-2 font-semibold">Kategori</th>
                <th className="py-2 pl-3 text-right font-semibold">Bulan ini</th>
                <th className="py-2 pl-3 text-right font-semibold">Bulan lalu</th>
                <th className="py-2 pl-3 text-right font-semibold">Perubahan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {comparison.map((row) => (
                <tr key={row.category}>
                  <td className="py-2.5">{row.category}</td>
                  <td className="num py-2.5 pl-3 text-right whitespace-nowrap">{formatRupiah(row.current)}</td>
                  <td className="num py-2.5 pl-3 text-right whitespace-nowrap">{formatRupiah(row.previous)}</td>
                  <td className="num py-2.5 pl-3 text-right whitespace-nowrap">{change(row.current, row.previous)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}

export function RecommendationView({
  data,
  basis,
}: {
  data: NonNullable<ReturnType<typeof recommendBudget>>;
  basis: string;
}) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
        <Figure label="Rata-rata pemasukan per bulan" value={formatRupiah(data.avgIncome)} tone="income" />
        <Figure label="Rata-rata pengeluaran per bulan" value={formatRupiah(data.avgExpense)} tone="expense" />
      </div>
      <Section title="Saran anggaran bulanan">
        <p className="mb-3 text-sm text-muted">{basis}</p>
        <ul className="divide-y divide-line border-t border-line text-sm">
          {data.items.map((item) => (
            <li key={item.category} className="flex items-center justify-between gap-3 py-2.5">
              <span>
                <span className="font-semibold">{item.category}</span>
                <span className="num block text-xs text-muted">Rata-rata {formatRupiah(item.average)}</span>
              </span>
              <span className="num font-medium">{formatRupiah(item.suggested)}</span>
            </li>
          ))}
        </ul>
      </Section>
      <p className="text-xs text-muted">
        Rekomendasi ini berdasarkan catatanmu sendiri dan bukan nasihat keuangan profesional.
      </p>
    </div>
  );
}

export function HealthView({ data }: { data: NonNullable<ReturnType<typeof healthScore>> }) {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold text-muted">Skor bulan ini</p>
        <p className="num mt-1 text-6xl font-semibold text-forest">
          {data.score}
          <span className="text-2xl text-muted"> / 100</span>
        </p>
        <p className="mt-1 font-bold">{data.status}</p>
      </div>
      <Section title="Rincian nilai">
        <ul className="divide-y divide-line">
          {data.parts.map((part) => (
            <li key={part.label} className="py-3">
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="font-semibold">{part.label}</span>
                <span className="num">
                  {part.points}/{part.max}
                </span>
              </div>
              <ProgressBar percent={(part.points / part.max) * 100} label={part.label} />
              <p className="mt-1.5 text-xs text-muted">{part.detail}</p>
            </li>
          ))}
        </ul>
        {!data.hasBudgets && (
          <p className="mt-2 text-xs text-muted">Atur anggaran supaya kepatuhan anggaran ikut dinilai.</p>
        )}
      </Section>
      <p className="text-xs text-muted">Skor ini gambaran sederhana dan bukan penilaian keuangan profesional.</p>
    </div>
  );
}

export function MonthlyReportView({
  month,
  name,
  transactions,
  usage,
}: {
  month: string;
  name: string;
  transactions: Transaction[];
  usage: ReturnType<typeof budgetUsage>;
}) {
  const sum = totals(transactions);
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-extrabold">Laporan {formatMonth(month)}</h2>
        <p className="text-sm text-muted">Monetta · {name}</p>
      </div>
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-3 print:grid-cols-3">
        <Figure label="Pemasukan" value={formatRupiah(sum.income)} tone="income" />
        <Figure label="Pengeluaran" value={formatRupiah(sum.expense)} tone="expense" />
        <Figure label="Selisih" value={formatRupiah(sum.net)} />
      </div>
      {usage.length > 0 && (
        <Section title="Anggaran vs realisasi">
          <ul className="divide-y divide-line text-sm">
            {usage.map((b) => (
              <li key={b.id} className="flex justify-between gap-3 py-2.5">
                <span>{b.category}</span>
                <span className="num text-right">
                  {formatRupiah(b.spent)} / {formatRupiah(b.limit_amount)} ({b.percent}%)
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title={`Rincian transaksi (${transactions.length})`}>
        {transactions.length === 0 ? (
          <p className="text-sm text-muted">Belum ada transaksi di bulan ini.</p>
        ) : (
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted">
                <tr className="border-b border-ink">
                  <th className="py-2 pr-3 font-semibold">Tanggal</th>
                  <th className="py-2 pr-3 font-semibold">Kategori</th>
                  <th className="py-2 pr-3 font-semibold">Keterangan</th>
                  <th className="py-2 text-right font-semibold">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {transactions.map((t) => (
                  <tr key={t.id} className="break-inside-avoid">
                    <td className="num py-2.5 pr-3 whitespace-nowrap">{formatDate(t.date)}</td>
                    <td className="py-2.5 pr-3">{t.category}</td>
                    <td className="py-2.5 pr-3">{t.note}</td>
                    <td className="num py-2.5 text-right whitespace-nowrap">
                      {t.type === "INCOME" ? "+" : "−"}
                      {formatRupiah(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}
