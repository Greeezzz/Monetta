import { EXPENSE_CATEGORIES } from "./constants.ts";
import { addDays, addMonths, formatDayShort, formatMonthShort, monthOf, weekStart } from "./date.ts";
import type { Budget, Transaction } from "./types.ts";

type Tx = Pick<Transaction, "type" | "amount" | "category" | "date">;

export function totals(transactions: Tx[]) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.type === "INCOME") income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, net: income - expense };
}

export function expenseByCategory(transactions: Tx[]) {
  return EXPENSE_CATEGORIES.map((category) => {
    const rows = transactions.filter((t) => t.type === "EXPENSE" && t.category === category);
    return { category, total: rows.reduce((sum, t) => sum + t.amount, 0), count: rows.length };
  }).filter((row) => row.count > 0);
}

export type Period = "harian" | "mingguan" | "bulanan";

export interface FlowPoint {
  key: string;
  label: string;
  income: number;
  expense: number;
}

/** Deret pemasukan vs pengeluaran; periode kosong tetap muncul sebagai 0. */
export function cashFlowSeries(transactions: Tx[], period: Period, todayDate: string): FlowPoint[] {
  const size = { harian: 14, mingguan: 8, bulanan: 6 }[period];
  const keys = Array.from({ length: size }, (_, i) => {
    const back = size - 1 - i;
    if (period === "harian") return addDays(todayDate, -back);
    if (period === "mingguan") return addDays(weekStart(todayDate), -7 * back);
    return addMonths(monthOf(todayDate), -back);
  });
  const keyOf = (date: string) =>
    period === "harian" ? date : period === "mingguan" ? weekStart(date) : monthOf(date);

  const points = new Map<string, FlowPoint>(
    keys.map((key) => [
      key,
      {
        key,
        label: period === "bulanan" ? formatMonthShort(key) : formatDayShort(key),
        income: 0,
        expense: 0,
      },
    ]),
  );
  for (const t of transactions) {
    if (t.date > todayDate) continue;
    const point = points.get(keyOf(t.date));
    if (!point) continue;
    if (t.type === "INCOME") point.income += t.amount;
    else point.expense += t.amount;
  }
  return [...points.values()];
}

/** Tanggal paling awal yang dibutuhkan cashFlowSeries. */
export function cashFlowStart(period: Period, todayDate: string): string {
  if (period === "harian") return addDays(todayDate, -13);
  if (period === "mingguan") return addDays(weekStart(todayDate), -49);
  return `${addMonths(monthOf(todayDate), -5)}-01`;
}

export type BudgetStatus = "aman" | "waspada" | "lewat";

export function budgetStatus(spent: number, limit: number): BudgetStatus {
  if (spent >= limit) return "lewat";
  // >= 80%, dihitung dengan bilangan bulat supaya pas di batas.
  if (spent * 100 >= limit * 80) return "waspada";
  return "aman";
}

export function budgetUsage(budgets: Budget[], monthTransactions: Tx[]) {
  const spentBy = new Map<string, number>(
    expenseByCategory(monthTransactions).map((row) => [row.category, row.total]),
  );
  return budgets.map((budget) => {
    const spent = spentBy.get(budget.category) ?? 0;
    return { ...budget, spent, percent: Math.round((spent / budget.limit_amount) * 100) };
  });
}

export function analyze(current: Tx[], previous: Tx[]) {
  const now = expenseByCategory(current);
  const before = expenseByCategory(previous);
  const biggest = [...now].sort((a, b) => b.total - a.total)[0] ?? null;
  const mostFrequent = [...now].sort((a, b) => b.count - a.count || b.total - a.total)[0] ?? null;
  const comparison = EXPENSE_CATEGORIES.map((category) => ({
    category,
    current: now.find((r) => r.category === category)?.total ?? 0,
    previous: before.find((r) => r.category === category)?.total ?? 0,
  })).filter((row) => row.current > 0 || row.previous > 0);

  return {
    biggest,
    mostFrequent,
    comparison,
    currentTotal: totals(current).expense,
    previousTotal: totals(previous).expense,
  };
}

const FLEXIBLE = new Set<string>(["Hiburan", "Lainnya"]);
const roundDown = (value: number) => Math.floor(value / 5000) * 5000;

/**
 * Saran anggaran dari rata-rata bulan-bulan yang ada catatannya.
 * Target belanja = 80% rata-rata pemasukan (sisihkan 20%). Kalau rata-rata
 * belanja melebihi target, pos fleksibel dipangkas dulu.
 */
export function recommendBudget(history: Tx[]) {
  const months = new Set(history.map((t) => monthOf(t.date))).size;
  if (months === 0) return null;

  const avgIncome = totals(history).income / months;
  const averages = expenseByCategory(history).map((r) => ({
    category: r.category,
    average: r.total / months,
  }));
  if (averages.length === 0) return null;

  const spending = averages.reduce((s, r) => s + r.average, 0);
  const target = avgIncome > 0 ? avgIncome * 0.8 : spending;
  const flexible = averages
    .filter((r) => FLEXIBLE.has(r.category))
    .reduce((s, r) => s + r.average, 0);
  const essential = spending - flexible;

  let essentialScale = 1;
  let flexibleScale = 1;
  if (spending > target) {
    if (essential < target && flexible > 0) {
      flexibleScale = (target - essential) / flexible;
    } else {
      essentialScale = flexibleScale = target / spending;
    }
  }

  return {
    months,
    avgIncome: Math.round(avgIncome),
    avgExpense: Math.round(spending),
    items: averages.map((r) => ({
      category: r.category,
      average: Math.round(r.average),
      suggested: roundDown(r.average * (FLEXIBLE.has(r.category) ? flexibleScale : essentialScale)),
    })),
  };
}

export interface HealthPart {
  label: string;
  points: number;
  max: number;
  detail: string;
}

/**
 * Skor 0-100: rasio tabungan (50), kepatuhan anggaran (30), konsistensi (20).
 * Tanpa anggaran, bagian itu tidak ikut dihitung.
 */
export function healthScore(current: Tx[], budgets: Budget[], todayDate: string) {
  if (current.length === 0) return null;
  const { income, expense } = totals(current);
  const parts: HealthPart[] = [];

  // Sisa 20% dari pemasukan = nilai penuh, impas = 20, minus 25% atau lebih = 0.
  const rate = income > 0 ? (income - expense) / income : -1;
  const ratioPoints =
    rate >= 0.2 ? 50 : rate >= 0 ? 20 + (rate / 0.2) * 30 : Math.max(0, 20 + (rate / 0.25) * 20);
  parts.push({
    label: "Pemasukan vs pengeluaran",
    points: Math.round(ratioPoints),
    max: 50,
    detail:
      income === 0
        ? "Belum ada pemasukan tercatat bulan ini."
        : rate >= 0
          ? `Kamu menyisakan ${Math.round(rate * 100)}% dari pemasukan.`
          : "Pengeluaranmu lebih besar dari pemasukan.",
  });

  const usage = budgetUsage(budgets, current);
  if (usage.length > 0) {
    const kept = usage.filter((b) => b.spent <= b.limit_amount).length;
    parts.push({
      label: "Patuh anggaran",
      points: Math.round((kept / usage.length) * 30),
      max: 30,
      detail: `${kept} dari ${usage.length} anggaran masih dalam batas.`,
    });
  }

  const elapsed = Number(todayDate.slice(8, 10));
  const days = new Set(current.filter((t) => t.date <= todayDate).map((t) => t.date)).size;
  parts.push({
    label: "Rajin mencatat",
    points: Math.round(Math.min(1, days / (elapsed * 0.5)) * 20),
    max: 20,
    detail: `Ada catatan di ${days} dari ${elapsed} hari bulan ini.`,
  });

  const max = parts.reduce((s, p) => s + p.max, 0);
  const score = Math.round((parts.reduce((s, p) => s + p.points, 0) / max) * 100);
  const status =
    score >= 80 ? "Sehat" : score >= 60 ? "Cukup" : score >= 40 ? "Perlu perhatian" : "Waspada";
  return { score, status, parts, hasBudgets: usage.length > 0 };
}
