import "server-only";
import { requireUser } from "./dal";
import { monthEnd, monthStart } from "./date";
import type { Budget, SavingGoal, Transaction } from "./types";

function fail(what: string, message: string): never {
  throw new Error(`Gagal memuat ${what}: ${message}`);
}

/** Transaksi milik user, terbaru dulu. Diambil bertahap karena API membatasi baris per request. */
export async function getTransactions(range: { from?: string; to?: string } = {}) {
  const { supabase, profile } = await requireUser();
  const rows: Transaction[] = [];

  for (;;) {
    let query = supabase.from("transactions").select("*", { count: "exact" }).eq("user_id", profile.id);
    if (range.from) query = query.gte("date", range.from);
    if (range.to) query = query.lte("date", range.to);
    const { data, count, error } = await query
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id")
      .range(rows.length, rows.length + 999)
      .returns<Transaction[]>();
    if (error) fail("transaksi", error.message);
    rows.push(...data);
    // Total dari header menghemat satu roundtrip kosong di akhir; batch kosong tetap jadi pengaman.
    if (data.length === 0 || (count !== null && rows.length >= count)) return rows;
  }
}

export const getMonthTransactions = (month: string) =>
  getTransactions({ from: monthStart(month), to: monthEnd(month) });

export async function getRecentTransactions(limit: number) {
  const { supabase, profile } = await requireUser();
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", profile.id)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit)
    .returns<Transaction[]>();
  if (error) fail("transaksi", error.message);
  return data;
}

export async function getAllTimeTotals() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("my_totals").single<{
    income: number;
    expense: number;
  }>();
  if (error) fail("saldo", error.message);
  return { income: Number(data.income), expense: Number(data.expense) };
}

export async function getBudgets(month: string) {
  const { supabase, profile } = await requireUser();
  const { data, error } = await supabase
    .from("budgets")
    .select("*")
    .eq("user_id", profile.id)
    .eq("month", month)
    .order("category")
    .returns<Budget[]>();
  if (error) fail("anggaran", error.message);
  return data;
}

export async function getSavingGoals() {
  const { supabase, profile } = await requireUser();
  const { data, error } = await supabase
    .from("saving_goals")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .returns<SavingGoal[]>();
  if (error) fail("target tabungan", error.message);
  return data;
}
