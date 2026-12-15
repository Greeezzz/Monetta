import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/utils/supabase/server";
import { isUserPremium } from "./premium";
import type { Profile } from "./types";

/**
 * Pintu masuk semua halaman dan action: pastikan login, ambil profil terbaru.
 * Status premium dihitung ulang tiap request, jadi otomatis kedaluwarsa.
 */
export const requireUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;
  if (!userId) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle<Profile>();
  if (error) throw new Error(`Gagal memuat profil: ${error.message}`);
  if (!profile) {
    throw new Error("Profil tidak ditemukan. Pastikan supabase/schema.sql sudah dijalankan.");
  }

  return { supabase, profile, isPremium: isUserPremium(profile) };
});

export async function requireAdmin() {
  const session = await requireUser();
  if (session.profile.role !== "ADMIN") redirect("/dashboard");
  return session;
}
