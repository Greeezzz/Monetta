"use client";

import { ArrowLeftRight, Gauge, House, Menu, PiggyBank, X, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/actions/auth";
import { PremiumBadge } from "@/components/ui";

interface Item {
  href: string;
  label: string;
  premium?: boolean;
}

const GROUPS: { label: string; items: Item[] }[] = [
  {
    label: "Catatan",
    items: [
      { href: "/dashboard", label: "Beranda" },
      { href: "/transaksi", label: "Transaksi" },
      { href: "/cash-flow", label: "Cash Flow" },
    ],
  },
  {
    label: "Rencana",
    items: [
      { href: "/anggaran", label: "Anggaran" },
      { href: "/tabungan", label: "Tabungan" },
    ],
  },
  { label: "Analisis", items: [{ href: "/laporan", label: "Laporan", premium: true }] },
];

const ADMIN_GROUP = { label: "Pengelola", items: [{ href: "/admin", label: "Admin" }] };

// Ikon hanya di bilah bawah: di sana label ruangnya sempit dan ikon membantu menemukan menu.
const BOTTOM: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Beranda", icon: House },
  { href: "/transaksi", label: "Transaksi", icon: ArrowLeftRight },
  { href: "/anggaran", label: "Anggaran", icon: Gauge },
  { href: "/tabungan", label: "Tabungan", icon: PiggyBank },
];

function Brand() {
  return (
    <Link href="/dashboard" className="flex min-h-11 items-center gap-2.5">
      <span className="rounded-xs bg-white p-0.5">
        <Image src="/images/monetta-mark.png" alt="" width={32} height={32} />
      </span>
      <span className="text-lg font-extrabold">Monetta</span>
    </Link>
  );
}

export function AppNav({
  name,
  isPremium,
  isAdmin,
}: {
  name: string;
  isPremium: boolean;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const groups = isAdmin ? [...GROUPS, ADMIN_GROUP] : GROUPS;
  const sheetItems = groups.flatMap((g) => g.items).filter((i) => !BOTTOM.some((b) => b.href === i.href));

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const item = ({ href, label, premium }: Item) => (
    <li key={href}>
      <Link
        href={href}
        onClick={() => setMenuOpen(false)}
        aria-current={pathname === href ? "page" : undefined}
        className={`flex min-h-11 cursor-pointer items-center gap-2 border-l-2 pr-2 pl-4 text-sm ${
          pathname === href
            ? "border-mint bg-white/10 font-bold text-white"
            : "border-transparent font-medium text-white/80 hover:bg-white/5 hover:text-white"
        }`}
      >
        <span className="flex-1">{label}</span>
        {premium && !isPremium && <PremiumBadge />}
      </Link>
    </li>
  );

  const account = (
    <div className="border-t border-white/20 pt-3 text-sm">
      <p className="truncate font-semibold">{name}</p>
      {isAdmin ? (
        <p className="mt-0.5 text-xs text-white/75">{isPremium ? "Akses Admin, Premium aktif" : "Akses Admin"}</p>
      ) : (
        <p className="mt-0.5 text-xs text-white/75">
          {isPremium ? "Paket Premium aktif. " : "Paket Free. "}
          <Link href="/upgrade" className="font-semibold text-coin underline underline-offset-2">
            {isPremium ? "Perpanjang" : "Upgrade ke Premium"}
          </Link>
        </p>
      )}
      <form action={logout}>
        <button type="submit" className="btn -ml-2 px-2 text-white/80 hover:text-white hover:underline">
          Keluar
        </button>
      </form>
    </div>
  );

  return (
    <div className="print:hidden">
      <aside
        data-surface="dark"
        className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-6 overflow-y-auto bg-forest p-5 text-white lg:flex"
      >
        <Brand />
        <nav aria-label="Menu utama" className="flex-1">
          {groups.map((group, i) => (
            <div key={group.label} className={i === 0 ? "" : "mt-5 border-t border-white/10 pt-5"}>
              {/* Kontras 55% dipertahankan di atas 4,5:1 (WCAG AA) walau sudah diredupkan. */}
              <p className="pointer-events-none mb-1 cursor-default pl-3 font-mono text-[11px] font-medium tracking-[0.12em] text-white/55 uppercase select-none">
                {group.label}
              </p>
              <ul>{group.items.map(item)}</ul>
            </div>
          ))}
        </nav>
        {account}
      </aside>

      <header data-surface="dark" className="flex items-center justify-between bg-forest px-4 py-1 text-white lg:hidden">
        <Brand />
        {isPremium ? (
          <PremiumBadge />
        ) : (
          !isAdmin && (
            <Link href="/upgrade" className="btn px-2 text-coin underline underline-offset-2">
              Upgrade
            </Link>
          )
        )}
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-30 flex flex-col justify-end bg-forest/60 lg:hidden">
          <button type="button" aria-label="Tutup menu" className="flex-1" onClick={() => setMenuOpen(false)} />
          <div data-surface="dark" className="space-y-3 border-t border-mint bg-forest p-4 pb-24 text-white">
            <ul>{sheetItems.map(item)}</ul>
            {account}
          </div>
        </div>
      )}

      <nav
        aria-label="Menu bawah"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-ink bg-cream pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {BOTTOM.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMenuOpen(false)}
            aria-current={pathname === href ? "page" : undefined}
            className={`flex min-h-16 flex-col items-center justify-center gap-1 border-t-2 text-[11px] ${
              pathname === href ? "border-forest font-bold text-forest" : "border-transparent font-semibold text-muted"
            }`}
          >
            <Icon size={21} aria-hidden />
            {label}
          </Link>
        ))}
        <button
          ref={trigger}
          type="button"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className={`flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 border-t-2 text-[11px] ${
            menuOpen || pathname === "/upgrade" || sheetItems.some((i) => i.href === pathname)
              ? "border-forest font-bold text-forest"
              : "border-transparent font-semibold text-muted"
          }`}
        >
          {menuOpen ? <X size={21} aria-hidden /> : <Menu size={21} aria-hidden />}
          Lainnya
        </button>
      </nav>
    </div>
  );
}
