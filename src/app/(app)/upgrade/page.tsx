import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader, Section } from "@/components/ui";
import { CS_WHATSAPP_DISPLAY, CS_WHATSAPP_INTL, PREMIUM_PRICE, QRIS_IMAGE_PATH } from "@/lib/constants";
import { requireUser } from "@/lib/dal";
import { formatTimestamp } from "@/lib/date";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Paket Premium" };

const BENEFITS = [
  "Budget Alert saat anggaran mendekati atau mencapai batas",
  "Analisis pengeluaran mendalam",
  "Rekomendasi anggaran",
  "Skor kesehatan keuangan",
  "Laporan bulanan yang bisa disimpan sebagai PDF",
];

export default async function UpgradePage() {
  const { profile, isPremium } = await requireUser();
  const message = `Halo CS Monetta, saya mau ${isPremium ? "perpanjang" : "upgrade ke"} Premium (${formatRupiah(PREMIUM_PRICE)}/bulan).\nEmail akun: ${profile.email}`;
  const whatsapp = `https://wa.me/${CS_WHATSAPP_INTL}?text=${encodeURIComponent(message)}`;

  return (
    <>
      <PageHeader title="Monetta Premium" description={`${formatRupiah(PREMIUM_PRICE)} per bulan, dibayar manual lewat WhatsApp.`} />
      {isPremium && profile.premium_until && (
        <p className="mb-6 border border-forest p-3 text-sm font-semibold">
          Premium kamu aktif sampai <span className="num">{formatTimestamp(profile.premium_until)}</span>.
        </p>
      )}
      <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
        <Section title="Isi paket">
          <p className="num text-3xl font-semibold">
            {formatRupiah(PREMIUM_PRICE)}
            <span className="font-sans text-sm font-semibold text-muted"> / bulan</span>
          </p>
          <ul className="mt-4 divide-y divide-line border-t border-line text-sm">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="py-2.5">
                {benefit}
              </li>
            ))}
          </ul>
        </Section>
        <Section title={`Cara ${isPremium ? "perpanjang" : "upgrade"}`}>
          <ol className="list-decimal space-y-2 pl-5 text-sm">
            <li>Chat CS lewat tombol di bawah. Email akunmu sudah terisi otomatis.</li>
            <li>Bayar {formatRupiah(PREMIUM_PRICE)} lewat QRIS atau e-wallet, lalu kirim bukti bayarnya.</li>
            <li>Tunggu admin mengaktifkan. Setelah aktif, muat ulang halaman ini.</li>
          </ol>
          {QRIS_IMAGE_PATH ? (
            <Image src={QRIS_IMAGE_PATH} alt="QRIS Monetta" width={240} height={240} className="mx-auto mt-3" />
          ) : (
            <p className="mt-3 text-xs text-muted">Kode QRIS atau nomor e-wallet dikirim CS lewat WhatsApp.</p>
          )}
          <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-premium mt-4 w-full">
            Konfirmasi via WhatsApp
          </a>
          <p className="mt-2 text-center text-xs text-muted">
            CS: <span className="num">{CS_WHATSAPP_DISPLAY}</span>
          </p>
        </Section>
      </div>
    </>
  );
}
