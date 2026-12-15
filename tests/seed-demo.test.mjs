// Menjalankan schema.sql lalu supabase/seed-demo.sql di PGlite, seperti di SQL Editor Supabase.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const DEMO = "00000000-0000-4000-8000-0000000000de";
const read = (f) => readFileSync(new URL(`../supabase/${f}`, import.meta.url), "utf8");
const seed = read("seed-demo.sql");
const db = new PGlite();
const one = async (sql) => (await db.query(sql, [DEMO])).rows[0];

before(async () => {
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  `);
  await db.exec(read("schema.sql"));
  await db.query("insert into auth.users values ($1, 'Demo@Monetta.id', '{}')", [DEMO]);
});

test("seed gagal dengan pesan jelas kalau email belum terdaftar", async () => {
  await assert.rejects(db.exec(seed.replace("'demo@monetta.id'", "'belum@ada.id'")), /belum terdaftar/);
});

test("seed mengisi transaksi, anggaran, tabungan, dan bisa dijalankan ulang", async () => {
  await db.exec(seed);
  await db.exec(seed);
  const count = async (t) => Number((await one(`select count(*) as n from public.${t} where user_id = $1`)).n);
  assert.equal(await count("transactions"), 16);
  assert.equal(await count("budgets"), 3);
  assert.equal(await count("saving_goals"), 2);
  const future = await one("select count(*) as n from public.transactions where user_id = $1 and date > current_date");
  assert.equal(Number(future.n), 0);
});

test("anggaran Makanan bulan ini tepat 85% supaya Budget Alert menyala", async () => {
  const r = await one(`
    select b.limit_amount, coalesce(sum(t.amount), 0) as spent
    from public.budgets b
    left join public.transactions t
      on t.user_id = b.user_id and t.category = b.category and t.type = 'EXPENSE'
     and to_char(t.date, 'YYYY-MM') = b.month
    where b.user_id = $1 and b.category = 'Makanan' and b.month = to_char(current_date, 'YYYY-MM')
    group by b.limit_amount`);
  assert.equal(Number(r.spent) * 100 / Number(r.limit_amount), 85);
});

test("akun demo jadi Premium aktif", async () => {
  const p = await one("select plan, premium_until > now() + interval '29 days' as active from public.profiles where id = $1");
  assert.equal(p.plan, "PREMIUM");
  assert.equal(p.active, true);
});
