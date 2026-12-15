import type { Metadata } from "next";
import { AddFundsForm, GoalForm } from "@/components/dashboard/PlanningForms";
import { EmptyState, PageHeader, ProgressBar } from "@/components/ui";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { getSavingGoals } from "@/lib/data";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Tabungan" };

export default async function SavingsPage() {
  const goals = await getSavingGoals();
  return (
    <>
      <PageHeader title="Target tabungan" description="Progres tiap target yang sedang kamu kumpulkan.">
        <GoalForm />
      </PageHeader>
      {goals.length === 0 ? (
        <EmptyState title="Belum ada target tabungan">
          Buat satu, misalnya dana darurat atau laptop, lalu tambahkan dana setiap kali kamu menyisihkan uang.
        </EmptyState>
      ) : (
        <ul className="grid md:grid-cols-2 md:gap-x-10">
          {goals.map((goal) => {
            const percent = Math.floor((goal.current_amount / goal.target_amount) * 100);
            return (
              <li key={goal.id} className="border-b border-line py-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="min-w-0 truncate font-bold">{goal.title}</h2>
                  <DeleteButton table="saving_goals" id={goal.id} name={`target ${goal.title}`} />
                </div>
                <p className="mb-2 text-sm">
                  <strong className="num font-medium">{formatRupiah(goal.current_amount)}</strong> dari{" "}
                  <span className="num">{formatRupiah(goal.target_amount)}</span>
                </p>
                <ProgressBar percent={percent} label={`Progres ${goal.title}`} />
                <div className="mt-3 flex items-center justify-between">
                  <span className="num text-sm font-semibold">{percent >= 100 ? "Tercapai" : `${percent}%`}</span>
                  <AddFundsForm goalId={goal.id} title={goal.title} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
