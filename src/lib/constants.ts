export const EXPENSE_CATEGORIES = [
  "Makanan",
  "Transportasi",
  "Pendidikan",
  "Hiburan",
  "Tagihan",
  "Kesehatan",
  "Lainnya",
] as const;

export const INCOME_CATEGORIES = ["Uang Saku", "Gaji", "Usaha", "Lainnya"] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

/**
 * Warna mengikuti kategori, bukan peringkat. Nada organik Monetta: forest, amber, teal, terakota, sage,
 * tanah liat. Pasangan bersebelahan lolos cek buta warna; identitas tetap didukung label di daftar.
 */
export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Makanan: "#12734a",
  Transportasi: "#e3a21a",
  Pendidikan: "#0f8fa0",
  Hiburan: "#d2603a",
  Tagihan: "#95b862",
  Kesehatan: "#a94f78",
  Lainnya: "#55605b",
};

export const FLOW_COLORS = { income: "#12967f", expense: "#e53e3e" } as const;

export const PREMIUM_PRICE = 15000;
export const CS_WHATSAPP_INTL = "6283875095310";
export const CS_WHATSAPP_DISPLAY = "083875095310";

/** Isi dengan path di /public (mis. "/images/qris.png") kalau QRIS sudah ada. */
export const QRIS_IMAGE_PATH: string | null = null;
