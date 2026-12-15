// Data CONTOH untuk preview paywall. Sengaja tidak menyentuh data user.
import { analyze, budgetUsage, healthScore, recommendBudget } from "./finance";
import type { Budget, Transaction } from "./types";

const tx = (i: number, type: Transaction["type"], amount: number, category: string, date: string): Transaction => ({
  id: `contoh-${i}`,
  user_id: "contoh",
  type,
  amount,
  category,
  date,
  note: "Contoh transaksi",
  created_at: `${date}T00:00:00Z`,
});

const CURRENT = [
  tx(1, "INCOME", 2000000, "Uang Saku", "2030-02-01"),
  tx(2, "EXPENSE", 450000, "Makanan", "2030-02-03"),
  tx(3, "EXPENSE", 200000, "Transportasi", "2030-02-05"),
  tx(4, "EXPENSE", 300000, "Hiburan", "2030-02-08"),
  tx(5, "EXPENSE", 150000, "Pendidikan", "2030-02-10"),
];
const PREVIOUS = [
  tx(6, "INCOME", 2000000, "Uang Saku", "2030-01-01"),
  tx(7, "EXPENSE", 500000, "Makanan", "2030-01-03"),
  tx(8, "EXPENSE", 250000, "Transportasi", "2030-01-07"),
  tx(9, "EXPENSE", 200000, "Hiburan", "2030-01-12"),
];
const BUDGETS: Budget[] = [
  { id: "contoh-a", category: "Makanan", limit_amount: 500000, month: "2030-02" },
  { id: "contoh-b", category: "Hiburan", limit_amount: 250000, month: "2030-02" },
];

export const DUMMY = {
  month: "2030-02",
  transactions: CURRENT,
  analysis: analyze(CURRENT, PREVIOUS),
  recommendation: recommendBudget(PREVIOUS)!,
  health: healthScore(CURRENT, BUDGETS, "2030-02-12")!,
  usage: budgetUsage(BUDGETS, CURRENT),
};
