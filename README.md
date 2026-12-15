# Monetta

"Tahu ke mana uangmu pergi." Aplikasi catatan keuangan (Next.js 16, Supabase, Tailwind).
Spesifikasi: [SPEC.md](SPEC.md) · Panduan agent: [AGENTS.md](AGENTS.md)

## Menjalankan

Butuh Node.js 22.18 ke atas (dipakai `npm test`).

1. Buat project di [supabase.com](https://supabase.com).
2. **SQL Editor:** tempel seluruh isi `supabase/schema.sql`, lalu **Run**.
3. **Authentication > URL Configuration:**
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/callback` (tambah juga domain produksi nanti).
4. Salin `.env.local.example` jadi `.env.local`, isi URL dan anon key.
5. `npm install` lalu `npm run dev`, buka http://localhost:3000.

Link konfirmasi email harus dibuka di browser yang sama dengan saat mendaftar.
Email bawaan Supabase dibatasi jumlahnya; untuk produksi pasang SMTP sendiri.

## Menjadikan akun pertama Admin

Daftar lewat aplikasi, lalu jalankan di SQL Editor:

```sql
update public.profiles
set role = 'ADMIN', plan = 'PREMIUM', premium_until = now() + interval '100 years'
where email = 'emailkamu@contoh.com';
```

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm test` | Test perhitungan dan keamanan database (tanpa perlu Supabase) |
| `npm run typecheck` / `npm run lint` | Cek TypeScript / ESLint |
| `npm run build` | Build produksi |

## Yang perlu diisi sebelum rilis

- QRIS: taruh gambarnya di `public/images/`, lalu isi `QRIS_IMAGE_PATH` di `src/lib/constants.ts`.
- Tanggal dihitung dalam WIB (`Asia/Jakarta`).
