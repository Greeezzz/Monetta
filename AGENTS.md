# AGENTS.md — Monetta Development Guide

File ini adalah panduan utama untuk AI Coding Agent (Claude) saat membangun dan mengembangkan aplikasi **Monetta**. Selalu baca `SPEC.md` sebelum menulis kode.

## 1. Active Skills & Personas

Saat mengerjakan proyek ini, aktifkan dan terapkan standar dari *skills* berikut:

* **`@skill:nextjs-supabase-ssr`**
  * Gunakan `@supabase/ssr` untuk membuat client Supabase terpisah: `src/utils/supabase/client.ts` (Browser), `src/utils/supabase/server.ts` (Server Components & Server Actions), dan `src/utils/supabase/proxy.ts` (Session refresh & Route protection, dipanggil dari `src/proxy.ts`; Next.js 16 memakai `proxy.ts`, bukan `middleware.ts`).
  * Jangan pernah mengekspos `SUPABASE_SERVICE_ROLE_KEY` ke sisi client. Saat ini tidak dipakai: operasi admin lewat fungsi `SECURITY DEFINER` di `supabase/schema.sql`.
  * Selalu siapkan file migrasi SQL (`supabase/schema.sql`) lengkap dengan **Row Level Security (RLS)** dan trigger auto-create `profiles` saat user baru register.

* **`@skill:ui-ux-fintech-mobile`**
  * Desain **Mobile-First** yang bersih, modern, dan tidak mengintimidasi (target: mahasiswa).
  * Gaya: buku besar editorial. Sudut 2px (maks 4px), tanpa bayangan, pemisah garis 1px, satu lapis wadah (tanpa kartu di dalam kartu). Semua angka Rupiah, persen, dan tanggal wajib memakai utility `num` (IBM Plex Mono, tabular). Tanpa em dash dan emoji di teks UI.
  * Ajakan upgrade hanya di kaki sidebar, bilah atas mobile, dan halaman Laporan/Upgrade. Jangan menaruh banner upsell di atas konten halaman.
  * Setiap rute utama punya `loading.tsx` berisi skeleton datar dari `components/ui/Skeleton.tsx`.
  * Gunakan palet warna Monetta secara konsisten: Forest Green (`#0D3B2E`) untuk sidebar/aksi utama, Mint (`#7BE495`) untuk pemasukan/progres, Coin Yellow (`#F5B041`) untuk badge Premium & warning, serta Cream (`#F8F7F2`) untuk background.
  * Desktop menggunakan Sidebar kiri; Mobile menggunakan Bottom Navigation Bar yang nyaman dijangkau jempol.
  * Tambahkan `app/manifest.ts` agar aplikasi mendukung *Add to Home Screen* (PWA).

* **`@skill:fullstack-rbac`**
  * Terapkan pemisahan role yang ketat antara `USER` dan `ADMIN`.
  * **Security Rule:** Validasi status `PREMIUM` dan `ADMIN` **wajib** dilakukan di sisi server (Server Components / Server Actions / Proxy), bukan hanya menyembunyikan tombol di frontend.
  * Buat helper `isUserPremium(profile)` yang mengecek `profile.plan === 'PREMIUM' && profile.premium_until && new Date(profile.premium_until) > new Date()`.

* **`@skill:data-visualization`**
  * Gunakan `recharts` untuk Pie Chart (Distribusi Pengeluaran) dan Bar/Line Chart (Personal Cash Flow).
  * Pastikan tooltip chart selalu memformat angka ke Rupiah (`Rp 150.000`).

* **`@skill:indonesian-copywriting`**
  * Semua teks UI, label, pesan error, dan empty state wajib menggunakan Bahasa Indonesia yang natural dan ramah.

## 2. Database & Keamanan

* Semua perubahan skema ditulis di `supabase/schema.sql` (harus tetap aman dijalankan ulang), lalu jalankan `npm test`.
* Jangan pernah memberi user login hak ubah `role`, `plan`, atau `premium_until`.
* Setiap Server Action wajib memanggil `requireUser()` / `requireAdmin()` dari `src/lib/dal.ts`.
* Env: lihat `.env.local.example`.

## 3. Coding Conventions & Standards

* **TypeScript:** Wajib strict mode, hindari penggunaan `any`.
* **Currency Formatting:** Selalu gunakan utility terpusat `formatRupiah(amount: number)` menggunakan `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })`.
* **Feature Gating UI:** Untuk halaman/komponen khusus Premium, bungkus dengan `<PremiumGate isPremium={...} preview={...}>{() => ...}</PremiumGate>`. `preview` wajib data contoh (`src/lib/dummy.ts`); query data asli hanya di dalam fungsi `children`. CTA mengarah ke `/upgrade` (konfirmasi WhatsApp `083875095310`).
* **Component Structure:** Pisahkan komponen UI reusable (`src/components/ui/`), komponen fitur (`src/components/dashboard/`, `src/components/admin/`), dan logic Supabase/helper (`src/utils/` & `src/lib/`).

## 4. Verification Checklist (Before Finishing Any Task)

* [ ] Apakah `supabase/schema.sql` sudah lengkap dengan RLS dan trigger `handle_new_user`?
* [ ] Apakah semua nominal uang sudah terformat dalam Rupiah tanpa desimal?
* [ ] Apakah route `/admin` otomatis me-redirect user biasa (`role: USER`)?
* [ ] Apakah `npm test`, `npm run typecheck`, `npm run lint`, dan `npm run build` lolos?
* [ ] Apakah fitur Premium (Budget Alert, Expense Analysis, Recommendation, Financial Health, Monthly Report) terkunci dengan benar untuk akun `FREE` dan langsung terbuka setelah di-upgrade dari `/admin`?
* [ ] Apakah tampilan di layar HP (mobile) rapi dengan Bottom Navigation dan logo Monetta tampil jelas?

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
