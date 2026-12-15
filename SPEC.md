# Monetta — Product & Technical Specification

## 1. Project Overview
**Monetta** adalah aplikasi *personal money management* dan *financial tracking* yang dirancang khusus untuk mahasiswa dan masyarakat umum. Fokus utamanya adalah kesederhanaan (tanpa istilah akuntansi rumit), visualisasi data yang jelas, dan kesadaran finansial (*financial awareness*).

* **Tagline:** "Tahu ke mana uangmu pergi."
* **Model Bisnis:** Freemium (Gratis untuk fitur dasar, **Paket Premium Rp 15.000/bulan** untuk fitur analisis & peringatan anggaran).
* **Arsitektur:** Single Fullstack Web Application (Mobile-First & PWA-ready) dengan **Role-Based Access Control (RBAC)** (`USER` dan `ADMIN`). Manajemen akun premium dilakukan di route `/admin` dalam aplikasi yang sama.

---

## 2. Brand Identity & Assets
* **Logo:** `public/images/monetta-logo.jpeg` (ikon PWA & favicon diturunkan dari file ini).
* **Color Palette (sesuai Company Profile):**
  * **Forest Green (Primary / Sidebar / Header):** `#0D3B2E`
  * **Mint Green (Accent / Growth / Positive):** `#7BE495`
  * **Coin Yellow (Premium Badge / Highlight):** `#F5B041`
  * **Soft Cream (Page Background):** `#F8F7F2`
  * **Danger Red (Pengeluaran / Over-budget):** `#E53E3E`
* **Bahasa UI:** Bahasa Indonesia yang santai, ramah, dan mudah dipahami mahasiswa.
* **Format Mata Uang:** Rupiah (`Rp 100.000`, tanpa desimal `,00`).

---

## 3. Feature Matrix (Free vs Premium)

### A. Fitur Gratis (Free Tier)
1. **Autentikasi Akun (Supabase Auth):** Register, Login, Logout.
2. **Dashboard Keuangan (`/dashboard`):**
   * Kartu ringkasan: Total Pemasukan, Total Pengeluaran, Saldo Tersisa.
   * Pie Chart distribusi pengeluaran per kategori.
   * Daftar Transaksi Terbaru.
   * Tombol cepat `+ Tambah Transaksi`.
3. **Pencatatan & Riwayat Transaksi (`/transaksi`):**
   * Input Pemasukan (Uang Saku, Gaji, Usaha, Lainnya) dan Pengeluaran.
   * Field: Nominal, Tanggal, Kategori (Makanan, Transportasi, Pendidikan, Hiburan, Tagihan, Kesehatan, Lainnya), dan Keterangan.
   * Filter & pencarian riwayat transaksi (harian, mingguan, bulanan).
4. **Personal Cash Flow (`/cash-flow`):**
   * Grafik perbandingan total pemasukan vs total pengeluaran per periode.
5. **Saving Goals (`/tabungan`):**
   * Buat target tabungan (contoh: *iPhone*, *Dana Darurat*), progress bar pencapaian (%), dan tombol `+ Tambah Dana`.

6. **Budgeting Dasar (`/anggaran`):**
   * Atur batas anggaran bulanan per kategori dan lihat jumlah yang sudah terpakai.

### B. Fitur Premium (Rp 15.000 / bulan)
*Catatan: User Free tetap bisa melihat menu fitur ini di navigasi, namun akan muncul tampilan **Locked / Paywall Preview** dengan tombol "Upgrade ke Premium". Preview di balik blur **hanya berisi data contoh**; server tidak mengambil atau mengirim data analitik asli untuk user Free.*

1. **Budget Alert (di `/dashboard` & `/anggaran`):**
   * Notifikasi banner/badge otomatis ketika realisasi pengeluaran mencapai $\ge 80\%$ (Warning - Kuning) atau $\ge 100\%$ (Over-budget - Merah).
2. **Expense Analysis (`/laporan` - Tab Analisis):**
   * Deteksi otomatis kategori pengeluaran terbesar, frekuensi transaksi tertinggi, dan perbandingan pengeluaran bulan ini vs bulan lalu.
3. **Budget Recommendation:**
   * Rekomendasi pembagian anggaran secara informatif berdasarkan histori transaksi user (sertakan disclaimer bahwa ini bersifat informatif, bukan nasihat keuangan profesional).
4. **Financial Health Summary:**
   * Skor/status kesehatan keuangan sederhana berdasarkan rasio pemasukan vs pengeluaran, kepatuhan anggaran, dan konsistensi pencatatan.
5. **Monthly Financial Report:**
   * Ringkasan laporan bulanan yang rapi dan bisa di-export/print ke PDF.

---

## 4. Alur Berlangganan & Admin Panel (`/admin`)

### Alur User Upgrade ke Premium:
1. User klik tombol **"Upgrade ke Premium (Rp 15.000/bln)"**.
2. Muncul modal/halaman instruksi pembayaran (QRIS / E-Wallet) dan tombol konfirmasi ke WhatsApp Customer Service Monetta (`083875095310`) dengan format pesan otomatis berisi **Email Akun User**.
3. User menunggu aktivasi dari Admin.

### Alur Admin Aktivasi (`/admin`):
* Hanya bisa diakses oleh akun dengan `role === 'ADMIN'` (divalidasi di `proxy.ts`, Server Components, Server Actions, dan fungsi database).
* **Daftar Pengguna:** Tabel berisi Nama, Email, Status (`FREE` / `PREMIUM`), dan Tanggal Berakhir Premium (`premium_until`).
* **Pencarian User:** Cari cepat berdasarkan email atau nama.
* **Aksi Cepat:**
  * Tombol **"Aktifkan Premium (30 Hari)"** -> Mengubah `plan = 'PREMIUM'` dan set `premium_until = now + 30 days`. Perubahan `plan` & `premium_until` hanya lewat fungsi `SECURITY DEFINER` (`admin_grant_premium`, `admin_revoke_premium`).
  * Tombol **"Perpanjang +30 Hari"** atau **"Cabut Premium"** (ubah kembali ke `FREE`).
* **Auto-Expire Check:** Saat user mengakses fitur premium, sistem mengecek apakah `premium_until > now()`. Jika sudah lewat, otomatis dianggap `FREE`.

---

## 5. Tech Stack & Supabase Schema
* **Framework:** Next.js 16 (App Router, `proxy.ts`) + TypeScript + Tailwind CSS.
* **Backend & Database:** Supabase (PostgreSQL + Supabase Auth + `@supabase/ssr`).
* **Mobile Experience:** Mobile-First UI + Web App Manifest (`manifest.json`) agar bisa di-install ke Home Screen HP (PWA).
* **Charts & Icons:** Recharts + Lucide React.

### Supabase Tables (PostgreSQL):
1. `profiles` (terhubung ke `auth.users` via trigger saat user mendaftar):
   * `id` (`uuid`, PK, FK -> `auth.users.id`)
   * `full_name` (`text`)
   * `email` (`text`)
   * `role` (`text`, default `'USER'`, values: `'USER'` | `'ADMIN'`)
   * `plan` (`text`, default `'FREE'`, values: `'FREE'` | `'PREMIUM'`)
   * `premium_until` (`timestamptz`, nullable)
   * `created_at` (`timestamptz`)
2. `transactions`:
   * `id` (`uuid`, PK)
   * `user_id` (`uuid`, FK -> `profiles.id`)
   * `type` (`text`: `'INCOME'` | `'EXPENSE'`)
   * `amount` (`bigint`)
   * `category` (`text`)
   * `date` (`date`)
   * `note` (`text`)
   * `created_at` (`timestamptz`)
3. `budgets`:
   * `id` (`uuid`, PK)
   * `user_id` (`uuid`, FK -> `profiles.id`)
   * `category` (`text`)
   * `limit_amount` (`bigint`)
   * `month` (`text`, format `'YYYY-MM'`)
4. `saving_goals`:
   * `id` (`uuid`, PK)
   * `user_id` (`uuid`, FK -> `profiles.id`)
   * `title` (`text`)
   * `target_amount` (`bigint`)
   * `current_amount` (`bigint`, default `0`)
   * `created_at` (`timestamptz`)

### Aturan Keamanan Database
* User login hanya boleh mengubah `profiles.full_name`; `role`, `plan`, dan `premium_until` terkunci di level kolom.
* Policy admin memakai `public.is_admin()` (`SECURITY DEFINER`) agar tidak *infinite recursion*.
* Data keuangan hanya bisa diakses pemiliknya, Admin pun tidak.
* `budgets` unik per (`user_id`, `category`, `month`).