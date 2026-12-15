// Menjalankan supabase/schema.sql di Postgres in-memory (PGlite) lalu
// mencoba membobolnya. Skema `auth` dan role Supabase ditiru secukupnya.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const ANDI = "00000000-0000-4000-8000-000000000001";
const BUDI = "00000000-0000-4000-8000-000000000002";
const ADMIN = "00000000-0000-4000-8000-000000000003";

const schema = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
const db = new PGlite();

/** Jalankan query sebagai user tertentu, seperti request lewat API Supabase. */
async function as(userId, sql, params) {
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId ?? ""]);
  await db.exec(`set role ${userId ? "authenticated" : "anon"}`);
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec("reset role");
  }
}

const profile = async (id) =>
  (await db.query("select * from public.profiles where id = $1", [id])).rows[0];

before(async () => {
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    grant execute on function auth.uid() to anon, authenticated, service_role;
    -- Supabase memberi hak penuh secara default; skema harus mencabutnya.
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  `);
  await db.exec(schema);
  for (const [id, email, name] of [
    [ANDI, "andi@contoh.id", "Andi"],
    [BUDI, "budi@contoh.id", "Budi"],
    [ADMIN, "admin@contoh.id", "Admin"],
  ]) {
    await db.query("insert into auth.users values ($1, $2, $3)", [
      id,
      email,
      { full_name: name, role: "ADMIN", plan: "PREMIUM" },
    ]);
  }
  await db.query("update public.profiles set role = 'ADMIN' where id = $1", [ADMIN]);
});

test("skema bisa dijalankan ulang tanpa error", async () => {
  await db.exec(schema);
});

test("profil baru selalu USER + FREE walau metadata minta lain", async () => {
  const p = await profile(ANDI);
  assert.equal(p.role, "USER");
  assert.equal(p.plan, "FREE");
  assert.equal(p.full_name, "Andi");
});

test("user tidak bisa mengubah role, plan, atau premium_until sendiri", async () => {
  for (const set of ["role = 'ADMIN'", "plan = 'PREMIUM'", "premium_until = now() + interval '1 year'"]) {
    await assert.rejects(as(ANDI, `update public.profiles set ${set} where id = '${ANDI}'`), /permission denied/);
  }
  assert.equal((await profile(ANDI)).plan, "FREE");
});

test("user tidak bisa insert atau delete profil", async () => {
  await assert.rejects(
    as(ANDI, `insert into public.profiles (id, role) values (gen_random_uuid(), 'ADMIN')`),
    /permission denied/,
  );
  await assert.rejects(as(ANDI, `delete from public.profiles where id = '${ANDI}'`), /permission denied/);
});

test("user bisa mengubah nama sendiri, tapi bukan nama orang lain", async () => {
  await as(ANDI, "update public.profiles set full_name = 'Andi P'");
  assert.equal((await profile(ANDI)).full_name, "Andi P");
  assert.equal((await profile(BUDI)).full_name, "Budi");
});

test("user hanya melihat profilnya; admin melihat semua (tanpa recursion)", async () => {
  assert.equal((await as(ANDI, "select id from public.profiles")).rows.length, 1);
  assert.equal((await as(ADMIN, "select id from public.profiles")).rows.length, 3);
});

test("fungsi admin ditolak untuk user biasa dan anon", async () => {
  await assert.rejects(as(ANDI, `select public.admin_grant_premium('${ANDI}')`), /Hanya admin/);
  await assert.rejects(as(ANDI, `select public.admin_revoke_premium('${BUDI}')`), /Hanya admin/);
  await assert.rejects(as(null, `select public.admin_grant_premium('${ANDI}')`), /permission denied/);
  await assert.rejects(as(null, "select * from public.profiles"), /permission denied/);
});

test("admin bisa aktifkan, perpanjang, dan cabut premium", async () => {
  const days = async () =>
    (await db.query(
      "select round(extract(epoch from premium_until - now()) / 86400)::int as d from public.profiles where id = $1",
      [BUDI],
    )).rows[0].d;

  await as(ADMIN, `select public.admin_grant_premium('${BUDI}')`);
  assert.equal(await days(), 30);
  await as(ADMIN, `select public.admin_grant_premium('${BUDI}')`);
  assert.equal(await days(), 60);

  await db.query("update public.profiles set premium_until = now() - interval '10 days' where id = $1", [BUDI]);
  await as(ADMIN, `select public.admin_grant_premium('${BUDI}')`);
  assert.equal(await days(), 30, "yang sudah kedaluwarsa dihitung dari hari ini");

  await as(ADMIN, `select public.admin_revoke_premium('${BUDI}')`);
  const p = await profile(BUDI);
  assert.equal(p.plan, "FREE");
  assert.equal(p.premium_until, null);
});

test("transaksi terisolasi per user, termasuk dari admin", async () => {
  await as(ANDI, "insert into public.transactions (type, amount, category, date) values ('INCOME', 500000, 'Gaji', '2026-12-01')");
  await as(ANDI, "insert into public.transactions (type, amount, category, date) values ('EXPENSE', 20000, 'Makanan', '2026-12-02')");

  assert.equal((await as(BUDI, "select * from public.transactions")).rows.length, 0);
  assert.equal((await as(ADMIN, "select * from public.transactions")).rows.length, 0);
  assert.equal((await as(BUDI, "delete from public.transactions")).affectedRows, 0);
  await assert.rejects(
    as(BUDI, `insert into public.transactions (user_id, type, amount, category, date) values ('${ANDI}', 'INCOME', 1, 'Gaji', '2026-12-01')`),
    /row-level security/,
  );

  const totals = (await as(ANDI, "select * from public.my_totals()")).rows[0];
  assert.equal(Number(totals.income), 500000);
  assert.equal(Number(totals.expense), 20000);
  const empty = (await as(BUDI, "select * from public.my_totals()")).rows[0];
  assert.equal(Number(empty.income), 0);
});

test("nominal dan kategori tidak valid ditolak database", async () => {
  const insert = (values) =>
    as(ANDI, `insert into public.transactions (type, amount, category, date) values (${values})`);
  await assert.rejects(insert("'EXPENSE', -5, 'Makanan', '2026-12-01'"), /check constraint/);
  await assert.rejects(insert("'INCOME', 5, 'Makanan', '2026-12-01'"), /check constraint/);
});

test("tambah dana tabungan hanya untuk pemiliknya dan harus positif", async () => {
  const goal = (await as(ANDI, "insert into public.saving_goals (title, target_amount) values ('Laptop', 8000000) returning id")).rows[0].id;
  await as(ANDI, `select public.add_saving_funds('${goal}', 100000)`);
  await assert.rejects(as(BUDI, `select public.add_saving_funds('${goal}', 100000)`), /tidak ditemukan/);
  await assert.rejects(as(ANDI, `select public.add_saving_funds('${goal}', -1)`), /lebih dari 0/);
  const row = (await as(ANDI, "select current_amount from public.saving_goals")).rows[0];
  assert.equal(Number(row.current_amount), 100000);
});
