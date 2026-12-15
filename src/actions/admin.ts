"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/dal";
import { formatTimestamp } from "@/lib/date";
import type { ActionState } from "@/lib/types";

export async function grantPremium(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.rpc("admin_grant_premium", {
    target_user: String(form.get("user_id") ?? ""),
  });
  if (error) return { error: "Gagal mengaktifkan premium." };
  revalidatePath("/", "layout");
  return { ok: true, message: `Premium aktif sampai ${formatTimestamp(String(data))}.` };
}

export async function revokePremium(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, profile } = await requireAdmin();
  const target = String(form.get("user_id") ?? "");
  if (target === profile.id) return { error: "Kamu tidak bisa mencabut Premium akunmu sendiri." };
  const { error } = await supabase.rpc("admin_revoke_premium", { target_user: target });
  if (error) return { error: "Gagal mencabut premium." };
  revalidatePath("/", "layout");
  return { ok: true, message: "Premium dicabut." };
}
