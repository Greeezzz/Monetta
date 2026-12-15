// Logika murni untuk layar pameran /display, dipisah supaya bisa dites tanpa browser.

/** Hanya URL http(s) yang boleh jadi QR, supaya ?url= tidak bisa diisi skema lain. */
function httpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Prioritas target QR: query ?url= lalu NEXT_PUBLIC_APP_URL lalu origin halaman. */
export function resolveQrUrl(param: string | null | undefined, envUrl: string | null | undefined, origin: string | null | undefined): string | null {
  return httpUrl(param) ?? httpUrl(envUrl) ?? httpUrl(origin);
}

/** Alamat pendek untuk dibaca pengunjung: tanpa protokol, www tetap, tanpa garis miring di ujung. */
export function shortUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
}

/** Jam WIB HH:MM, tidak bergantung zona waktu laptop. */
export function wibTime(date: Date): string {
  const parts = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("hour")}:${get("minute")}`;
}

export const HIGHLIGHTS = [
  { index: "01", label: "Catat", text: "Pemasukan, pengeluaran & kategori tercatat dalam hitungan detik" },
  { index: "02", label: "Pantau", text: "Grafik Cash Flow, batas anggaran & progres target tabungan" },
  { index: "03", label: "Paham", text: "Budget Alert, analisis pola belanja & Laporan Bulanan PDF" },
] as const;

export const TICKER_MS = 5000;
export const CONTROLS_IDLE_MS = 3000;
