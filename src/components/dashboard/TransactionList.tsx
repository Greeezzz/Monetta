import { DeleteButton } from "@/components/ui/DeleteButton";
import { formatDate } from "@/lib/date";
import { formatRupiah } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { TransactionModal } from "./TransactionModal";

export function TransactionList({
  transactions,
  today,
  editable = false,
}: {
  transactions: Transaction[];
  today: string;
  editable?: boolean;
}) {
  return (
    <ul className="divide-y divide-line">
      {transactions.map((t) => {
        const income = t.type === "INCOME";
        return (
          <li key={t.id} className="flex flex-wrap items-center gap-x-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{t.note || t.category}</p>
              <p className="text-xs text-muted">
                {t.category} · <span className="num">{formatDate(t.date)}</span>
              </p>
            </div>
            <p className={`num text-sm font-medium ${income ? "text-income-ink" : "text-danger-ink"}`}>
              {income ? "+" : "−"}
              {formatRupiah(t.amount)}
            </p>
            {editable && (
              <div className="flex basis-full justify-end sm:basis-auto">
                <TransactionModal today={today} transaction={t} />
                <DeleteButton table="transactions" id={t.id} name={`transaksi ${t.note || t.category}`} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
