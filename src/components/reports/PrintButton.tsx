"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary">
      <Printer size={17} aria-hidden /> Cetak / Simpan PDF
    </button>
  );
}
