import type { Metadata } from "next";
import Link from "next/link";
import { BudgetAlerts } from "@/components/dashboard/BudgetAlerts";
import { ExpenseShare } from "@/components/dashboard/ExpenseShare";
import { TransactionList } from "@/components/dashboard/TransactionList";
import { TransactionModal } from "@/components/dashboard/TransactionModal";
import { EmptyState, Figure, PageHeader, Section } from "@/components/ui";
import { requireUser } from "@/lib/dal";
import { getAllTimeTotals, getBudgets, getMonthTransactions, getRecentTransactions } from "@/lib/data";
import { formatMonth, monthOf, today } from "@/lib/date";
import { budgetUsage, expenseByCategory, totals } from "@/lib/finance";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Beranda" };

export default async function DashboardPage() {
  const { profile, isPremium } = await requireUser();
  const now = today();
  const month = monthOf(now);
  // Budget Alert hanya untuk Premium; untuk FREE query-nya tidak dijalankan sama sekali.
  const [all, monthTx, recent, budgets] = await Promise.all([
    getAllTimeTotals(),
    getMonthTransactions(month),
    getRecentTransactions(6),
    isPremium ? getBudgets(month) : null,
  ]);
  const summary = totals(monthTx);
  const byCategory = expenseByCategory(monthTx);
  const usage = budgets ? budgetUsage(budgets, monthTx) : null;
  const firstName = profile.full_name.split(" ")[0];

  return (
    <>
      <PageHeader title={firstName ? `Halo, ${firstName}` : "Halo"} description={`Ringkasan ${formatMonth(month)}`}>
        <TransactionModal today={now} />
      </PageHeader>

      {usage && <BudgetAlerts usage={usage} />}

      <div className="mb-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div className="col-span-2 sm:col-span-1">
          <Figure
            label="Saldo tersisa"
            value={formatRupiah(all.income - all.expense)}
            note="Dari semua catatanmu"
            size="text-3xl lg:text-4xl"
          />
        </div>
        <Figure label="Pemasukan bulan ini" value={formatRupiah(summary.income)} tone="income" />
        <Figure label="Pengeluaran bulan ini" value={formatRupiah(summary.expense)} tone="expense" />
      </div>

      <div className="grid gap-x-10 gap-y-8 xl:grid-cols-2">
        <Section title="Pengeluaran per kategori">
          {byCategory.length > 0 ? (
            <ExpenseShare data={byCategory} />
          ) : (
            <EmptyState title="Belum ada pengeluaran bulan ini">
              Catat satu lewat tombol Tambah transaksi, lalu porsi tiap kategori muncul di sini.
            </EmptyState>
          )}
        </Section>
        <Section
          title="Transaksi terbaru"
          aside={
            <Link href="/transaksi" className="text-sm font-semibold text-forest underline underline-offset-4">
              Lihat semua
            </Link>
          }
        >
          {recent.length > 0 ? (
            <TransactionList transactions={recent} today={now} />
          ) : (
            <EmptyState title="Belum ada transaksi">
              Tekan Tambah transaksi di kanan atas untuk mencatat uang masuk atau keluar pertamamu.
            </EmptyState>
          )}
        </Section>
      </div>
    </>
  );
}
