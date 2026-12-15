import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Monetta: tahu ke mana uangmu pergi",
    short_name: "Monetta",
    description: "Catat pemasukan, pengeluaran, anggaran, dan tabunganmu.",
    lang: "id",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f8f7f2",
    theme_color: "#0d3b2e",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
