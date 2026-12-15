import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveQrUrl, shortUrl, wibTime } from "../src/lib/display.ts";

test("target QR: ?url= lalu env lalu origin", () => {
  assert.equal(resolveQrUrl("https://a.id/coba", "https://env.id", "http://localhost:3000"), "https://a.id/coba");
  assert.equal(resolveQrUrl(null, "https://env.id", "http://localhost:3000"), "https://env.id/");
  assert.equal(resolveQrUrl("", "", "http://localhost:3000"), "http://localhost:3000/");
  assert.equal(resolveQrUrl(null, null, null), null);
});

test("target QR hanya http(s); nilai lain dilewati", () => {
  assert.equal(resolveQrUrl("javascript:alert(1)", "https://env.id", null), "https://env.id/");
  assert.equal(resolveQrUrl("bukan url", null, "https://monetta.vercel.app"), "https://monetta.vercel.app/");
  assert.equal(resolveQrUrl("data:text/html,x", "ftp://x.id", null), null);
});

test("alamat pendek tanpa protokol dan garis miring akhir", () => {
  assert.equal(shortUrl("https://monetta.vercel.app/"), "monetta.vercel.app");
  assert.equal(shortUrl("http://localhost:3000/register"), "localhost:3000/register");
});

test("jam selalu WIB, apa pun zona laptop", () => {
  assert.equal(wibTime(new Date("2026-12-15T02:05:00Z")), "09:05");
  assert.equal(wibTime(new Date("2026-12-15T17:30:00Z")), "00:30");
});
