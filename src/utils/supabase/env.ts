export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase belum diatur. Salin .env.local.example jadi .env.local, isi URL dan anon key, lalu jalankan ulang server.",
    );
  }
  return { url, key };
}
