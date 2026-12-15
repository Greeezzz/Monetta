import Link from "next/link";
import type { ReactNode } from "react";
import { PREMIUM_PRICE } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";

/**
 * `children` berupa fungsi: query data asli hanya dijalankan kalau premium.
 * User FREE cuma menerima `preview`, yang WAJIB berisi data contoh.
 */
export async function PremiumGate({
  isPremium,
  preview,
  children,
}: {
  isPremium: boolean;
  preview: ReactNode;
  children: () => ReactNode | Promise<ReactNode>;
}) {
  if (isPremium) return <>{await children()}</>;

  return (
    <div className="relative min-h-96 overflow-hidden">
      <div inert aria-hidden className="pointer-events-none max-h-[34rem] overflow-hidden blur-[6px] select-none">
        {preview}
      </div>
      <div className="absolute inset-0 flex items-start justify-center bg-cream/50 px-4 pt-12">
        <div className="panel w-full max-w-sm border-ink">
          <h2 className="text-lg font-extrabold">Fitur Premium</h2>
          <p className="mt-1 text-sm text-muted">
            Tampilan di belakang memakai data contoh. Upgrade untuk melihat hasil dari catatanmu sendiri.
          </p>
          <Link href="/upgrade" className="btn-premium mt-4 w-full">
            Upgrade ke Premium <span className="whitespace-nowrap">({formatRupiah(PREMIUM_PRICE)}/bln)</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
