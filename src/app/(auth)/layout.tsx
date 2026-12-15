import Image from "next/image";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-3 border-b border-ink pb-5">
        <Image src="/images/monetta-mark.png" alt="Logo Monetta" width={56} height={56} priority />
        <div>
          <p className="text-2xl font-extrabold text-forest">Monetta</p>
          <p className="text-sm text-muted">Tahu ke mana uangmu pergi.</p>
        </div>
      </div>
      {children}
    </main>
  );
}
