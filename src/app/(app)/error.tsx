"use client";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="max-w-md border-t border-ink pt-4">
      <h1 className="text-xl font-extrabold">Halaman ini gagal dimuat</h1>
      <p className="mt-2 text-sm text-muted">
        Server tidak membalas dengan benar. Muat ulang dulu. Kalau masih gagal, hubungi CS Monetta lewat WhatsApp.
      </p>
      <button type="button" onClick={reset} className="btn-primary mt-4">
        Muat ulang
      </button>
    </div>
  );
}
