"use server";

import { revalidatePath } from "next/cache";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/constants";
import { requireUser } from "@/lib/dal";
import { isValidDate, isValidMonth } from "@/lib/date";
import { parseAmount } from "@/lib/format";
import type { ActionState } from "@/lib/types";

// Setiap action memanggil requireUser(): Server Action bisa dipanggil langsung
// lewat POST, bukan hanya dari tombol di UI. RLS menjaga lapisan database.

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const includes = (list: readonly string[], value: string) => list.includes(value);
const BAD_AMOUNT = "Nominal harus angka bulat lebih dari 0.";
const SAVE_FAILED = "Gagal menyimpan. Coba lagi ya.";

function done(message: string): ActionState {
  revalidatePath("/", "layout");
  return { ok: true, message };
}

export async function saveTransaction(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, profile } = await requireUser();
  const id = text(form, "id");
  const type = text(form, "type");
  const category = text(form, "category");
  const date = text(form, "date");
  const note = text(form, "note");
  const amount = parseAmount(text(form, "amount"));

  if (type !== "INCOME" && type !== "EXPENSE") return { error: "Pilih jenis transaksi." };
  if (!includes(type === "INCOME" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES, category)) {
    return { error: "Pilih kategori." };
  }
  if (amount === null) return { error: BAD_AMOUNT };
  if (!isValidDate(date)) return { error: "Tanggal belum benar." };
  if (note.length > 200) return { error: "Keterangan maksimal 200 karakter." };

  const row = { type, category, date, note, amount };
  const { data, error } = id
    ? await supabase.from("transactions").update(row).eq("id", id).eq("user_id", profile.id).select("id")
    : await supabase.from("transactions").insert({ ...row, user_id: profile.id }).select("id");
  if (error || data.length === 0) return { error: SAVE_FAILED };
  return done("Transaksi tersimpan.");
}

export async function deleteRecord(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, profile } = await requireUser();
  const table = text(form, "table");
  if (!includes(["transactions", "budgets", "saving_goals"], table)) return { error: SAVE_FAILED };

  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", text(form, "id"))
    .eq("user_id", profile.id);
  if (error) return { error: "Gagal menghapus. Coba lagi ya." };
  return done("Dihapus.");
}

export async function saveBudget(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, profile } = await requireUser();
  const category = text(form, "category");
  const month = text(form, "month");
  const limit = parseAmount(text(form, "amount"));
  if (!includes(EXPENSE_CATEGORIES, category)) return { error: "Pilih kategori." };
  if (!isValidMonth(month)) return { error: "Bulan belum benar." };
  if (limit === null) return { error: BAD_AMOUNT };

  const { error } = await supabase
    .from("budgets")
    .upsert(
      { user_id: profile.id, category, month, limit_amount: limit },
      { onConflict: "user_id,category,month" },
    );
  if (error) return { error: SAVE_FAILED };
  return done("Anggaran tersimpan.");
}

export async function createGoal(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, profile } = await requireUser();
  const title = text(form, "title");
  const target = parseAmount(text(form, "amount"));
  if (!title || title.length > 80) return { error: "Isi nama target (maksimal 80 karakter)." };
  if (target === null) return { error: BAD_AMOUNT };

  const { error } = await supabase
    .from("saving_goals")
    .insert({ user_id: profile.id, title, target_amount: target });
  if (error) return { error: SAVE_FAILED };
  return done("Target dibuat.");
}

export async function addFunds(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const amount = parseAmount(text(form, "amount"));
  if (amount === null) return { error: BAD_AMOUNT };

  const { error } = await supabase.rpc("add_saving_funds", { goal_id: text(form, "id"), amount });
  if (error) return { error: SAVE_FAILED };
  return done("Dana ditambahkan.");
}
