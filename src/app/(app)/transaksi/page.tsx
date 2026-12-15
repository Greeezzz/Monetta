import type { Metadata } from "next";
import Link from "next/link";
import { TransactionList } from "@/components/dashboard/TransactionList";
import { TransactionModal } from "@/components/dashboard/TransactionModal";
import { EmptyState, PageHeader, Stepper, Tabs } from "@/components/ui";
import { getTransactions } from "@/lib/data";
import {
  addDays, addMonths, formatDate, formatDayShort, formatMonth, isValidDate,
  monthEnd, monthOf, monthStart, today, weekStart,
} from "@/lib/date";
import { totals } from "@/lib/finance";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Transaksi" };

const PERIODS = { bulanan: "Bulanan", mingguan: "Mingguan", harian: "Harian", semua: "Semua" } as const;
type Period = keyof typeof PERIODS;
const LIMIT = 200;

export default async function TransactionsPage({ searchParams }: PageProps<"/transaksi">) {
  const params = await searchParams;
  const one = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "");
  const now = today();
  const period: Period = Object.hasOwn(PERIODS, one("periode")) ? (one("periode") as Period) : "bulanan";
  const date = isValidDate(one("tgl")) ? one("tgl") : now;
  const type = one("jenis") === "INCOME" || one("jenis") === "EXPENSE" ? one("jenis") : "";
  const q = one("q").trim().toLowerCase();

  let range: { from?: string; to?: string } = {};
  let label = "Semua waktu";
  let prev = date;
  let next = date;
  if (period === "harian") {
    range = { from: date, to: date };
    label = formatDate(date);
    prev = addDays(date, -1);
    next = addDays(date, 1);
  } else if (period === "mingguan") {
    const start = weekStart(date);
    range = { from: start, to: addDays(start, 6) };
    label = `${formatDayShort(start)} – ${formatDayShort(addDays(start, 6))}`;
    prev = addDays(start, -7);
    next = addDays(start, 7);
  } else if (period === "bulanan") {
    const month = monthOf(date);
    range = { from: monthStart(month), to: monthEnd(month) };
    label = formatMonth(month);
    prev = monthStart(addMonths(month, -1));
    next = monthStart(addMonths(month, 1));
  }

  const href = (overrides: Record<string, string>) =>
    `/transaksi?${new URLSearchParams({ periode: period, tgl: date, jenis: type, q, ...overrides })}`;

  const rows = (await getTransactions(range)).filter(
    (t) => (type === "" || t.type === type) && (q === "" || `${t.note} ${t.category}`.toLowerCase().includes(q)),
  );
  const sum = totals(rows);

  return (
    <>
      <PageHeader title="Transaksi" description="Semua uang masuk dan keluar, bisa dicari dan difilter.">
        <TransactionModal today={now} />
      </PageHeader>

      <Tabs
        items={Object.entries(PERIODS).map(([key, text]) => ({
          href: href({ periode: key }),
          label: text,
          active: key === period,
        }))}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {period !== "semua" && <Stepper label={label} prevHref={href({ tgl: prev })} nextHref={href({ tgl: next })} />}
        <form action="/transaksi" className="flex basis-full flex-wrap gap-2 sm:flex-1 sm:basis-0">
          <input type="hidden" name="periode" value={period} />
          <input type="hidden" name="tgl" value={date} />
          <label className="basis-full sm:min-w-40 sm:flex-1 sm:basis-0">
            <span className="sr-only">Cari keterangan atau kategori</span>
            <input key={q} name="q" defaultValue={q} placeholder="Cari keterangan / kategori" className="input" />
          </label>
          <label className="flex-1 sm:flex-none">
            <span className="sr-only">Jenis</span>
            <select key={type} name="jenis" defaultValue={type} className="input">
              <option value="">Semua jenis</option>
              <option value="INCOME">Pemasukan</option>
              <option value="EXPENSE">Pengeluaran</option>
            </select>
          </label>
          <button type="submit" className="btn-outline">
            Cari
          </button>
        </form>
      </div>

      <section className="border-t border-ink pt-3">
        <p className="flex flex-wrap gap-x-4 gap-y-1 border-b border-line pb-3 text-sm">
          <span className="whitespace-nowrap">
            <span className="num">{rows.length}</span> transaksi
          </span>
          <span className="whitespace-nowrap">
            Masuk <strong className="num font-medium text-income-ink">{formatRupiah(sum.income)}</strong>
          </span>
          <span className="whitespace-nowrap">
            Keluar <strong className="num font-medium text-danger-ink">{formatRupiah(sum.expense)}</strong>
          </span>
        </p>
        {rows.length > 0 ? (
          <TransactionList transactions={rows.slice(0, LIMIT)} today={now} editable />
        ) : (
          <EmptyState title="Tidak ada transaksi">
            {q || type ? (
              <>
                Tidak ada yang cocok dengan filter ini.{" "}
                <Link href={href({ q: "", jenis: "" })} className="font-semibold text-forest underline underline-offset-4">
                  Hapus filter
                </Link>
              </>
            ) : (
              "Belum ada catatan di periode ini. Pindah periode atau tambah transaksi baru."
            )}
          </EmptyState>
        )}
        {rows.length > LIMIT && (
          <p className="pt-3 text-xs text-muted">
            Menampilkan <span className="num">{LIMIT}</span> transaksi terbaru. Persempit periode atau pakai pencarian untuk
            melihat yang lain.
          </p>
        )}
      </section>
    </>
  );
}
