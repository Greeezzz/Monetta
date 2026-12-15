"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/types";
import { createClient } from "@/utils/supabase/server";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Email atau password salah.",
  email_not_confirmed: "Email kamu belum dikonfirmasi. Cek inbox (dan folder spam) ya.",
  user_already_exists: "Email ini sudah terdaftar. Coba masuk saja.",
  weak_password: "Password terlalu lemah. Pakai yang lebih panjang dan acak.",
  over_email_send_rate_limit: "Terlalu banyak email dikirim. Coba lagi beberapa menit.",
  over_request_rate_limit: "Terlalu banyak percobaan. Tunggu sebentar ya.",
};

const messageFor = (code: string | undefined) =>
  MESSAGES[code ?? ""] ?? "Ada kendala di server. Coba lagi sebentar.";

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Email dan password wajib diisi." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: messageFor(error.code) };
  redirect("/dashboard");
}

export async function register(_: ActionState, form: FormData): Promise<ActionState> {
  const fullName = String(form.get("full_name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!fullName || fullName.length > 100) return { error: "Isi nama kamu (maksimal 100 karakter)." };
  if (!email.includes("@")) return { error: "Format email belum benar." };
  if (password.length < 8) return { error: "Password minimal 8 karakter." };

  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName }, emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: messageFor(error.code) };
  if (data.session) redirect("/dashboard");
  return { ok: true, message: `Cek email ${email} untuk mengaktifkan akunmu.` };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
