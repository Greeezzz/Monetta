import Link from "next/link";
import { budgetStatus, type budgetUsage } from "@/lib/finance";
import { formatRupiah } from "@/lib/format";

/** Fitur Premium: hanya dirender kalau server sudah memastikan user premium. */
export function BudgetAlerts({ usage }: { usage: ReturnType<typeof budgetUsage> }) {
  const alerts = usage
    .map((b) => ({ ...b, status: budgetStatus(b.spent, b.limit_amount) }))
    .filter((b) => b.status !== "aman")
    .sort((a, b) => b.percent - a.percent);
  if (alerts.length === 0) return null;

  return (
    <ul className="mb-6 space-y-2">
      {alerts.map((b) => {
        const over = b.status === "lewat";
        return (
          <li key={b.id}>
            <Link
              href="/anggaran"
              className={`block rounded-sm border p-3 text-sm hover:bg-white ${over ? "border-danger" : "border-coin"}`}
            >
              <strong>
                {b.category} {over ? "sudah mencapai batas" : "hampir habis"} (<span className="num">{b.percent}%</span>).
              </strong>{" "}
              Terpakai <span className="num">{formatRupiah(b.spent)}</span> dari{" "}
              <span className="num">{formatRupiah(b.limit_amount)}</span>.
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
