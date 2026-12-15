import { test } from "node:test";
import assert from "node:assert/strict";
import { formatRupiah, parseAmount } from "../src/lib/format.ts";
import { today, addMonths, monthEnd, weekStart, isValidDate } from "../src/lib/date.ts";
import { isUserPremium } from "../src/lib/premium.ts";
import { budgetStatus, cashFlowSeries, healthScore, recommendBudget } from "../src/lib/finance.ts";

const tx = (type, amount, category, date) => ({ type, amount, category, date });

test("rupiah tanpa desimal", () => {
  assert.equal(formatRupiah(100000), "Rp 100.000");
  assert.equal(formatRupiah(-2500), "-Rp 2.500");
});

test("parseAmount menolak input yang ambigu", () => {
  assert.equal(parseAmount("Rp 1.500.000"), 1500000);
  assert.equal(parseAmount("20000"), 20000);
  for (const bad of ["", "0", "-5", "10,50", "1.5", "1e5", "abc"]) assert.equal(parseAmount(bad), null, bad);
});

test("tanggal dihitung dalam WIB", () => {
  assert.equal(today(new Date("2026-12-31T18:00:00Z")), "2027-01-01");
  assert.equal(addMonths("2027-01", -1), "2026-12");
  assert.equal(monthEnd("2028-02"), "2028-02-29");
  assert.equal(weekStart("2026-12-13"), "2026-12-07");
  assert.equal(isValidDate("2026-02-30"), false);
});

test("premium butuh plan DAN tanggal yang belum lewat", () => {
  const now = new Date("2026-12-15T00:00:00Z");
  assert.equal(isUserPremium({ plan: "PREMIUM", premium_until: "2027-01-01T00:00:00Z" }, now), true);
  assert.equal(isUserPremium({ plan: "PREMIUM", premium_until: "2026-12-01T00:00:00Z" }, now), false);
  assert.equal(isUserPremium({ plan: "PREMIUM", premium_until: null }, now), false);
  assert.equal(isUserPremium({ plan: "FREE", premium_until: "2027-01-01T00:00:00Z" }, now), false);
});

test("batas budget alert 80% dan 100%", () => {
  assert.equal(budgetStatus(79999, 100000), "aman");
  assert.equal(budgetStatus(80000, 100000), "waspada");
  assert.equal(budgetStatus(100000, 100000), "lewat");
});

test("cash flow mengisi periode kosong dengan nol", () => {
  const series = cashFlowSeries([tx("INCOME", 5000, "Gaji", "2026-12-14")], "harian", "2026-12-15");
  assert.equal(series.length, 14);
  assert.equal(series.at(-2).income, 5000);
  assert.equal(series.at(-1).income, 0);
});

test("rekomendasi memangkas pos fleksibel dulu", () => {
  const result = recommendBudget([
    tx("INCOME", 1000000, "Gaji", "2026-11-01"),
    tx("EXPENSE", 600000, "Makanan", "2026-11-02"),
    tx("EXPENSE", 400000, "Hiburan", "2026-11-03"),
  ]);
  assert.deepEqual(
    result.items.map((i) => [i.category, i.suggested]),
    [["Makanan", 600000], ["Hiburan", 200000]],
  );
  assert.equal(recommendBudget([]), null);
});

test("skor kesehatan", () => {
  assert.equal(healthScore([], [], "2026-12-15"), null);
  const good = [tx("INCOME", 1000000, "Gaji", "2026-12-01")];
  for (let d = 1; d <= 8; d++) good.push(tx("EXPENSE", 10000, "Makanan", `2026-12-0${d}`));
  assert.equal(healthScore(good, [], "2026-12-15").score, 100);
  const bad = healthScore([tx("EXPENSE", 500000, "Hiburan", "2026-12-01")], [], "2026-12-15");
  assert.equal(bad.status, "Waspada");
});

test("setiap kategori pengeluaran punya warna unik", async () => {
  const { CATEGORY_COLORS, EXPENSE_CATEGORIES } = await import("../src/lib/constants.ts");
  const colors = EXPENSE_CATEGORIES.map((c) => CATEGORY_COLORS[c]);
  assert.ok(colors.every((c) => /^#[0-9a-f]{6}$/.test(c)));
  assert.equal(new Set(colors).size, EXPENSE_CATEGORIES.length);
});
