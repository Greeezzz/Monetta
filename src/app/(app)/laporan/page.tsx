import type { Metadata } from "next";
import { PremiumGate } from "@/components/PremiumGate";
import { PrintButton } from "@/components/reports/PrintButton";
import { AnalysisView, HealthView, MonthlyReportView, RecommendationView } from "@/components/reports/views";
import { EmptyState, PageHeader, Stepper, Tabs } from "@/components/ui";
import { requireUser } from "@/lib/dal";
import { getBudgets, getMonthTransactions, getTransactions } from "@/lib/data";
import { addMonths, formatMonth, isValidMonth, monthEnd, monthOf, monthStart, today } from "@/lib/date";
import { DUMMY } from "@/lib/dummy";
import { analyze, budgetUsage, healthScore, recommendBudget } from "@/lib/finance";

export const metadata: Metadata = { title: "Laporan" };

const TABS = {
  analisis: "Analisis",
  rekomendasi: "Rekomendasi",
  skor: "Skor Kesehatan",
  bulanan: "Laporan Bulanan",
} as const;
type Tab = keyof typeof TABS;

const empty = (title: string, text: string) => <EmptyState title={title}>{text}</EmptyState>;

export default async function ReportsPage({ searchParams }: PageProps<"/laporan">) {
  const { profile, isPremium } = await requireUser();
  const params = await searchParams;
  const tab: Tab =
    typeof params.tab === "string" && Object.hasOwn(TABS, params.tab) ? (params.tab as Tab) : "analisis";
  const now = today();
  const thisMonth = monthOf(now);
  const month = typeof params.bulan === "string" && isValidMonth(params.bulan) ? params.bulan : thisMonth;

  const preview = {
    analisis: <AnalysisView data={DUMMY.analysis} />,
    rekomendasi: <RecommendationView data={DUMMY.recommendation} basis="Contoh perhitungan." />,
    skor: <HealthView data={DUMMY.health} />,
    bulanan: <MonthlyReportView month={DUMMY.month} name="Contoh" transactions={DUMMY.transactions} usage={DUMMY.usage} />,
  }[tab];

  // Hanya dipanggil oleh PremiumGate kalau user premium.
  async function report() {
    if (tab === "analisis") {
      const [current, previous] = await Promise.all([
        getMonthTransactions(thisMonth),
        getMonthTransactions(addMonths(thisMonth, -1)),
      ]);
      if (current.length + previous.length === 0) {
        return empty("Belum ada data untuk dianalisis", "Catat beberapa transaksi bulan ini atau bulan lalu, lalu buka halaman ini lagi.");
      }
      return (
        <>
          <p className="mb-3 text-sm text-muted">{formatMonth(thisMonth)} masih berjalan, jadi angkanya bisa berubah.</p>
          <AnalysisView data={analyze(current, previous)} />
        </>
      );
    }

    if (tab === "rekomendasi") {
      const history = await getTransactions({
        from: monthStart(addMonths(thisMonth, -3)),
        to: monthEnd(addMonths(thisMonth, -1)),
      });
      let data = recommendBudget(history);
      let basis = data
        ? `Berdasarkan ${data.months} bulan terakhir yang ada catatannya. Target: sisihkan 20% pemasukan.`
        : "";
      if (!data) {
        data = recommendBudget(await getMonthTransactions(thisMonth));
        basis = "Sementara berdasarkan bulan ini saja, jadi masih kasar. Target: sisihkan 20% pemasukan.";
      }
      return data ? (
        <RecommendationView data={data} basis={basis} />
      ) : (
        empty("Belum bisa memberi saran", "Saran dihitung dari pengeluaranmu. Catat beberapa pengeluaran dulu.")
      );
    }

    if (tab === "skor") {
      const [current, budgets] = await Promise.all([getMonthTransactions(thisMonth), getBudgets(thisMonth)]);
      const data = healthScore(current, budgets, now);
      return data ? <HealthView data={data} /> : empty("Belum ada skor", "Skor dihitung dari catatan bulan ini. Tambahkan satu transaksi untuk memulai.");
    }

    const [transactions, budgets] = await Promise.all([getMonthTransactions(month), getBudgets(month)]);
    return (
      <>
        <div className="mb-4 flex flex-wrap justify-between gap-2 print:hidden">
          <Stepper
            label={formatMonth(month)}
            prevHref={`/laporan?tab=bulanan&bulan=${addMonths(month, -1)}`}
            nextHref={`/laporan?tab=bulanan&bulan=${addMonths(month, 1)}`}
          />
          <PrintButton />
        </div>
        <MonthlyReportView
          month={month}
          name={profile.full_name || profile.email}
          transactions={[...transactions].reverse()}
          usage={budgetUsage(budgets, transactions)}
        />
      </>
    );
  }

  return (
    <>
      <div className="print:hidden">
        <PageHeader title="Laporan" description="Analisis, saran anggaran, skor kesehatan, dan laporan bulanan." />
      </div>
      <Tabs
        items={(Object.keys(TABS) as Tab[]).map((key) => ({
          href: `/laporan?tab=${key}`,
          label: TABS[key],
          active: key === tab,
        }))}
      />
      <PremiumGate isPremium={isPremium} preview={preview}>
        {report}
      </PremiumGate>
    </>
  );
}
