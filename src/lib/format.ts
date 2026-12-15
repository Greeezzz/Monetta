const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

/** "Rp 100.000" (spasi biasa, bukan non-breaking, supaya konsisten di mana pun). */
export function formatRupiah(amount: number): string {
  return rupiah.format(amount).replace(/\u00a0/g, " ");
}

/** Label sumbu chart yang ringkas: 1500000 -> "1,5 jt". */
export function formatShort(amount: number): string {
  return new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(
    amount,
  );
}

/**
 * Baca input nominal. Menerima "100000", "100.000", "Rp 100.000".
 * Desimal dan angka negatif ditolak (null).
 */
export function parseAmount(input: string): number | null {
  const cleaned = input.replace(/^\s*rp/i, "").replace(/\s/g, "");
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(cleaned)) return null;
  const value = Number(cleaned.replace(/\./g, ""));
  return value > 0 && value <= 1_000_000_000_000 ? value : null;
}
