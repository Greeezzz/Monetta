import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-b border-ink pb-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2 print:hidden">{children}</div>}
    </header>
  );
}

/** Satu blok isi: garis atas tinta, judul, lalu konten. Tanpa kotak. */
export function Section({
  title,
  aside,
  children,
  className = "",
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`border-t border-ink pt-3 ${className}`}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="text-base font-bold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

const TONES = { plain: "text-ink", income: "text-income-ink", expense: "text-danger-ink" } as const;

/** Label kecil di atas angka mono. Dipakai untuk ringkasan di mana pun. */
export function Figure({
  label,
  value,
  note,
  tone = "plain",
  size = "text-xl sm:text-2xl",
}: {
  label: string;
  value: string;
  note?: string;
  tone?: keyof typeof TONES;
  size?: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className={`num mt-1 font-semibold break-words ${size} ${TONES[tone]}`}>{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

/** Kosong itu wajar: sebut sebabnya dan satu langkah berikutnya. */
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="max-w-md py-6">
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function PremiumBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-block rounded-xs bg-coin px-1.5 py-px text-[11px] font-bold text-forest ${className}`}>
      Premium
    </span>
  );
}

export function ProgressBar({
  percent,
  label,
  color = "bg-forest",
}: {
  percent: number;
  label: string;
  color?: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.min(100, Math.round(percent))}
      className="h-1.5 bg-line"
    >
      <div className={`h-full ${color}`} style={{ width: `${Math.min(100, percent)}%` }} />
    </div>
  );
}

export function Stepper({
  label,
  prevHref,
  nextHref,
}: {
  label: string;
  prevHref: string;
  nextHref: string;
}) {
  return (
    <div className="inline-flex items-center rounded-sm border border-muted bg-white">
      <Link href={prevHref} className="btn px-3 hover:bg-line" aria-label="Sebelumnya">
        <ChevronLeft size={18} aria-hidden />
      </Link>
      <span className="num min-w-32 border-x border-line px-2 text-center text-sm font-medium">{label}</span>
      <Link href={nextHref} className="btn px-3 hover:bg-line" aria-label="Berikutnya">
        <ChevronRight size={18} aria-hidden />
      </Link>
    </div>
  );
}

export function Tabs({ items }: { items: { href: string; label: string; active: boolean }[] }) {
  return (
    <nav className="mb-5 flex flex-wrap gap-x-6 print:hidden">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`flex min-h-11 items-center border-b-2 text-sm whitespace-nowrap ${
            item.active
              ? "border-forest font-bold text-forest"
              : "border-transparent font-semibold text-muted hover:text-ink"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
