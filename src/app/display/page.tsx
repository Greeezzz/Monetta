import type { Metadata } from "next";
import { Kiosk } from "@/components/display/Kiosk";

// Layar stand pameran: publik, tanpa sesi dan tanpa data pengguna.
export const metadata: Metadata = {
  title: "Layar pameran",
  robots: { index: false, follow: false },
};

export default function DisplayPage() {
  return <Kiosk />;
}
