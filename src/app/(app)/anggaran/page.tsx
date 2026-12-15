import type { Metadata } from "next";
import { BudgetAlerts } from "@/components/dashboard/BudgetAlerts";
import { BudgetForm } from "@/components/dashboard/PlanningForms";
import { EmptyState, PageHeader, ProgressBar, Stepper } from "@/components/ui";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { requireUser } from "@/lib/dal";
import { getBudgets, getMonthTransactions } from "@/lib/data";
import { addMonths, formatMonth, isValidMonth, monthOf, today } from "@/lib/date";
import { budgetStatus, budgetUsage, type BudgetStatus } from "@/lib/finance";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Anggaran" };

const STYLE: Record<BudgetStatus, { bar: string; text: string }> = {
  aman: { bar: "bg-forest", text: "Aman" },
  waspada: { bar: "bg-coin", text: "Hampir habis" },
  lewat: { bar: "bg-danger", text: "Mencapai batas" },
};

export default async function BudgetPage({ searchParams }: PageProps<"/anggaran">) {
  const { isPremium } = await requireUser();
  const { bulan } = await searchParams;
  const month = typeof bulan === "string" && isValidMonth(bulan) ? bulan : monthOf(today());
  const [budgets, transactions] = await Promise.all([getBudgets(month), getMonthTransactions(month)]);
  const usage = budgetUsage(budgets, transactions);

  return (
    <>
      <PageHeader title="Anggaran" description="Batas belanja bulanan per kategori.">
        <Stepper
          label={formatMonth(month)}
          prevHref={`/anggaran?bulan=${addMonths(month, -1)}`}
          nextHref={`/anggaran?bulan=${addMonths(month, 1)}`}
        />
        <BudgetForm month={month} />
      </PageHeader>

      {isPremium && <BudgetAlerts usage={usage} />}

      {usage.length === 0 ? (
        <EmptyState title="Belum ada anggaran untuk bulan ini">
          Tekan Atur anggaran, pilih kategori, lalu isi batas per bulan. Pemakaiannya dihitung dari transaksimu.
        </EmptyState>
      ) : (
        <ul className="grid md:grid-cols-2 md:gap-x-10">
          {usage.map((b) => {
            // Status peringatan adalah fitur Premium; user gratis hanya melihat angka.
            const status = isPremium ? STYLE[budgetStatus(b.spent, b.limit_amount)] : null;
            return (
              <li key={b.id} className="border-b border-line py-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h2 className="font-bold">
                    {b.category}
                    {status && <span className="ml-2 text-xs font-semibold text-muted">{status.text}</span>}
                  </h2>
                  <DeleteButton table="budgets" id={b.id} name={`anggaran ${b.category}`} />
                </div>
                <ProgressBar percent={b.percent} label={`Terpakai ${b.category}`} color={status?.bar} />
                <p className="mt-2 text-sm">
                  <strong className="num font-medium">{formatRupiah(b.spent)}</strong> dari{" "}
                  <span className="num">{formatRupiah(b.limit_amount)}</span>{" "}
                  <span className="num text-muted">({b.percent}%)</span>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
