-- =====================================================================
-- Monetta — skema database Supabase
-- Cara pakai: buka Supabase Dashboard > SQL Editor, tempel SELURUH isi
-- file ini, lalu klik Run. Aman dijalankan ulang.
--
-- JADIKAN AKUN PERTAMA SEBAGAI ADMIN
-- Daftar dulu lewat aplikasi, lalu jalankan di SQL Editor:
--
--   update public.profiles
--   set role = 'ADMIN', plan = 'PREMIUM', premium_until = now() + interval '100 years'
--   where email = 'emailkamu@contoh.com';
--
-- (premium_until wajib diisi: PREMIUM tanpa tanggal berakhir dianggap FREE.)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Tabel
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null default '' check (char_length(full_name) <= 100),
  email         text not null default '',
  role          text not null default 'USER' check (role in ('USER', 'ADMIN')),
  plan          text not null default 'FREE' check (plan in ('FREE', 'PREMIUM')),
  premium_until timestamptz,
  created_at    timestamptz not null default now()
);

create table if not exists public.transactions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  type       text not null check (type in ('INCOME', 'EXPENSE')),
  amount     bigint not null check (amount > 0 and amount <= 1000000000000),
  category   text not null,
  date       date not null,
  note       text not null default '' check (char_length(note) <= 200),
  created_at timestamptz not null default now(),
  constraint transactions_category_check check (
    (type = 'INCOME' and category in ('Uang Saku', 'Gaji', 'Usaha', 'Lainnya'))
    or
    (type = 'EXPENSE' and category in
      ('Makanan', 'Transportasi', 'Pendidikan', 'Hiburan', 'Tagihan', 'Kesehatan', 'Lainnya'))
  )
);

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, date desc);

create table if not exists public.budgets (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  category     text not null check (category in
    ('Makanan', 'Transportasi', 'Pendidikan', 'Hiburan', 'Tagihan', 'Kesehatan', 'Lainnya')),
  limit_amount bigint not null check (limit_amount > 0 and limit_amount <= 1000000000000),
  month        text not null check (month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  unique (user_id, category, month)
);

create table if not exists public.saving_goals (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title          text not null check (char_length(title) between 1 and 80),
  target_amount  bigint not null check (target_amount > 0 and target_amount <= 1000000000000),
  current_amount bigint not null default 0 check (current_amount >= 0 and current_amount <= 1000000000000),
  created_at     timestamptz not null default now()
);

create index if not exists saving_goals_user_idx on public.saving_goals (user_id);

-- ---------------------------------------------------------------------
-- 2. Trigger: buat/sinkronkan profil dari auth.users
--    role & plan TIDAK pernah diambil dari metadata pendaftaran, karena
--    metadata bisa diisi bebas oleh pendaftar.
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    left(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 100)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- Akun yang sudah ada sebelum skema ini dipasang
insert into public.profiles (id, email, full_name)
select id,
       coalesce(email, ''),
       left(trim(coalesce(raw_user_meta_data ->> 'full_name', '')), 100)
from auth.users
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 3. Helper admin
--    SECURITY DEFINER membaca profiles tanpa melewati RLS, sehingga
--    policy di tabel profiles tidak memanggil dirinya sendiri
--    (infinite recursion).
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'ADMIN'
  );
$$;

-- ---------------------------------------------------------------------
-- 4. Hak akses tabel
--    Cabut semua dulu, lalu beri seperlunya. Di profiles, user login hanya
--    boleh mengubah kolom full_name. role/plan/premium_until tidak bisa
--    diubah dari API; hanya lewat fungsi admin di bawah atau SQL Editor.
-- ---------------------------------------------------------------------
revoke all on public.profiles, public.transactions, public.budgets, public.saving_goals
  from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant select, insert, update, delete
  on public.transactions, public.budgets, public.saving_goals to authenticated;

grant all on public.profiles, public.transactions, public.budgets, public.saving_goals
  to service_role;

-- ---------------------------------------------------------------------
-- 5. Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles     enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets      enable row level security;
alter table public.saving_goals enable row level security;

drop policy if exists "profiles: baca milik sendiri atau admin" on public.profiles;
create policy "profiles: baca milik sendiri atau admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "profiles: ubah nama sendiri" on public.profiles;
create policy "profiles: ubah nama sendiri"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Data keuangan hanya untuk pemiliknya. Admin pun tidak bisa membacanya.
drop policy if exists "transactions: milik sendiri" on public.transactions;
create policy "transactions: milik sendiri"
  on public.transactions for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "budgets: milik sendiri" on public.budgets;
create policy "budgets: milik sendiri"
  on public.budgets for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "saving_goals: milik sendiri" on public.saving_goals;
create policy "saving_goals: milik sendiri"
  on public.saving_goals for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- 6. Fungsi aplikasi
-- ---------------------------------------------------------------------

-- Admin: aktifkan atau perpanjang premium 30 hari. Kalau masih aktif,
-- 30 hari ditambahkan dari tanggal berakhir yang lama.
create or replace function public.admin_grant_premium(target_user uuid)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_until timestamptz;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh mengubah paket' using errcode = '42501';
  end if;

  update public.profiles
  set plan = 'PREMIUM',
      premium_until = greatest(coalesce(premium_until, now()), now()) + interval '30 days'
  where id = target_user
  returning premium_until into new_until;

  if new_until is null then
    raise exception 'User tidak ditemukan' using errcode = 'P0002';
  end if;
  return new_until;
end;
$$;

create or replace function public.admin_revoke_premium(target_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh mengubah paket' using errcode = '42501';
  end if;

  update public.profiles
  set plan = 'FREE', premium_until = null
  where id = target_user;

  if not found then
    raise exception 'User tidak ditemukan' using errcode = 'P0002';
  end if;
end;
$$;

-- Total sepanjang waktu untuk saldo. SECURITY INVOKER: RLS tetap berlaku.
create or replace function public.my_totals()
returns table (income bigint, expense bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    coalesce(sum(amount) filter (where type = 'INCOME'), 0)::bigint,
    coalesce(sum(amount) filter (where type = 'EXPENSE'), 0)::bigint
  from public.transactions
  where user_id = (select auth.uid());
$$;

-- Tambah dana tabungan secara atomik (tidak hilang kalau diklik dua kali).
create or replace function public.add_saving_funds(goal_id uuid, amount bigint)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if amount is null or amount <= 0 then
    raise exception 'Nominal harus lebih dari 0' using errcode = '22023';
  end if;

  update public.saving_goals g
  set current_amount = g.current_amount + add_saving_funds.amount
  where g.id = add_saving_funds.goal_id and g.user_id = (select auth.uid());

  if not found then
    raise exception 'Target tabungan tidak ditemukan' using errcode = 'P0002';
  end if;
end;
$$;

-- ---------------------------------------------------------------------
-- 7. Hak eksekusi fungsi
-- ---------------------------------------------------------------------
revoke all on function
  public.handle_new_user(),
  public.handle_user_email_change(),
  public.is_admin(),
  public.admin_grant_premium(uuid),
  public.admin_revoke_premium(uuid),
  public.my_totals(),
  public.add_saving_funds(uuid, bigint)
from public, anon, authenticated;

grant execute on function
  public.is_admin(),
  public.admin_grant_premium(uuid),
  public.admin_revoke_premium(uuid),
  public.my_totals(),
  public.add_saving_funds(uuid, bigint)
to authenticated;
