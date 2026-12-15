-- Data demo Monetta untuk pameran. Ganti email di baris 8, lalu jalankan seluruh file di Supabase SQL Editor.
-- Akun dengan email itu harus sudah register lewat aplikasi.
-- PERHATIAN: semua transaksi, anggaran, dan target tabungan akun itu DIHAPUS dulu, supaya file ini aman dijalankan ulang.
-- Tanggal dihitung dari hari ini: 7 transaksi bulan lalu dan 9 transaksi bulan ini (tidak pernah di masa depan).
-- Akun juga dijadikan Premium 30 hari supaya Budget Alert, analisis, dan laporan bisa didemokan.
do $$
declare
  demo_email constant text := 'demo@monetta.id';
  uid uuid;
  m1 date := (date_trunc('month', current_date) - interval '1 month')::date;  -- awal bulan lalu
  m0 date := date_trunc('month', current_date)::date;                         -- awal bulan ini
  this_month text := to_char(current_date, 'YYYY-MM');
begin
  select id into uid from public.profiles where lower(email) = lower(demo_email);
  if uid is null then
    raise exception 'Akun % belum terdaftar. Register dulu lewat aplikasi, lalu jalankan ulang.', demo_email;
  end if;

  delete from public.transactions where user_id = uid;
  delete from public.budgets where user_id = uid;
  delete from public.saving_goals where user_id = uid;

  -- least(..., current_date) menjaga transaksi bulan ini tidak jatuh di masa depan.
  insert into public.transactions (user_id, type, amount, category, date, note) values
    (uid, 'INCOME',  1500000, 'Uang Saku',    m1 + 1,  'Uang saku bulanan dari orang tua'),
    (uid, 'INCOME',   300000, 'Usaha',        m1 + 12, 'Freelance desain poster himpunan'),
    (uid, 'EXPENSE',  380000, 'Makanan',      m1 + 6,  'Makan siang kantin selama sebulan'),
    (uid, 'EXPENSE',  120000, 'Transportasi', m1 + 9,  'Isi bensin motor'),
    (uid, 'EXPENSE',   95000, 'Pendidikan',   m1 + 14, 'Buku Pengantar Akuntansi'),
    (uid, 'EXPENSE',   60000, 'Hiburan',      m1 + 18, 'Nonton bioskop'),
    (uid, 'EXPENSE',   60000, 'Tagihan',      m1 + 22, 'Token listrik kos'),

    (uid, 'INCOME',  1500000, 'Uang Saku',    m0,                             'Uang saku bulanan dari orang tua'),
    (uid, 'EXPENSE',  175000, 'Makanan',      least(m0 + 1, current_date),    'Belanja bulanan di warung'),
    (uid, 'EXPENSE',  150000, 'Makanan',      least(m0 + 5, current_date),    'Makan siang kantin seminggu'),
    (uid, 'EXPENSE',  100000, 'Makanan',      least(m0 + 9, current_date),    'Kopi dan nongkrong bareng teman'),
    (uid, 'EXPENSE',   50000, 'Transportasi', least(m0 + 3, current_date),    'Isi bensin motor'),
    (uid, 'EXPENSE',   40000, 'Transportasi', least(m0 + 7, current_date),    'Ojek online ke kampus'),
    (uid, 'EXPENSE',   75000, 'Tagihan',      least(m0 + 2, current_date),    'Paket data bulanan'),
    (uid, 'EXPENSE',   25000, 'Pendidikan',   least(m0 + 4, current_date),    'Fotokopi modul kuliah'),
    (uid, 'EXPENSE',   50000, 'Hiburan',      least(m0 + 8, current_date),    'Top-up game');

  -- Makanan bulan ini: 175.000 + 150.000 + 100.000 = 425.000 dari 500.000 (85%), jadi Budget Alert menyala.
  insert into public.budgets (user_id, category, limit_amount, month) values
    (uid, 'Makanan',      500000, this_month),
    (uid, 'Transportasi', 200000, this_month),
    (uid, 'Hiburan',      150000, this_month);

  insert into public.saving_goals (user_id, title, target_amount, current_amount) values
    (uid, 'Laptop untuk kuliah', 6000000, 2400000),
    (uid, 'Dana darurat',        1500000,  900000);

  update public.profiles
  set plan = 'PREMIUM', premium_until = greatest(coalesce(premium_until, now()), now() + interval '30 days')
  where id = uid;

  raise notice 'Data demo terisi untuk %', demo_email;
end
$$;
