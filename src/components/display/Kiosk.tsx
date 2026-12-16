"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CONTROLS_IDLE_MS, HIGHLIGHTS, TICKER_MS, resolveQrUrl, shortUrl, wibTime } from "@/lib/display";

const VIDEO_SRC = "/video/monetta-promo-16x9.mp4";
const ENV_URL = process.env.NEXT_PUBLIC_APP_URL ?? null;

const noSubscribe = () => () => {};
const qrSnapshot = () => resolveQrUrl(new URLSearchParams(window.location.search).get("url"), ENV_URL, window.location.origin);
const qrServerSnapshot = () => resolveQrUrl(null, ENV_URL, null);

// Jam diperbarui tiap detik; snapshot berupa string jadi render ulang hanya saat menitnya berganti.
const subscribeClock = (onChange: () => void) => {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
};
const clockSnapshot = () => wibTime(new Date());
const clockServerSnapshot = () => "--:--";

/** Cegah layar laptop tidur selama halaman terlihat; diminta ulang saat tab aktif lagi. */
function useWakeLock() {
  useEffect(() => {
    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;
    const acquire = async () => {
      if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (cancelled) await lock.release();
        else sentinel = lock;
      } catch {
        // Browser menolak (hemat baterai atau izin); halaman tetap jalan tanpa wake lock.
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible" && (!sentinel || sentinel.released)) void acquire();
    };
    void acquire();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void sentinel?.release().catch(() => {});
    };
  }, []);
}

function Ticker() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % HIGHLIGHTS.length), TICKER_MS);
    return () => window.clearInterval(id);
  }, []);
  const item = HIGHLIGHTS[index];
  return (
    <div
      className="flex min-h-24 shrink-0 items-center gap-6 overflow-hidden border-t border-ink/15 px-4 py-3 sm:min-h-[72px] lg:h-[72px] lg:px-6 lg:py-0"
      aria-live="polite"
    >
      <div key={index} className="flex min-w-0 flex-col items-start gap-1 motion-safe:animate-ticker-in sm:flex-row sm:items-baseline sm:gap-5">
        <span className="shrink-0 font-mono text-sm font-semibold uppercase tracking-[0.14em] text-[#12734A]">
          <span className="num">{item.index}</span> {item.label}
        </span>
        <span className="text-[clamp(15px,2.1vh,22px)] font-medium leading-snug tracking-[-0.01em] lg:truncate">{item.text}</span>
      </div>
      <div className="ml-auto hidden shrink-0 gap-1.5 sm:flex" aria-hidden>
        {HIGHLIGHTS.map((h, i) => (
          <span key={h.index} className={`h-0.5 w-6 transition-colors ${i === index ? "bg-[#12734A]" : "bg-ink/20"}`} />
        ))}
      </div>
    </div>
  );
}

const timecode = (seconds: number) => {
  const s = Math.floor(seconds);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

const meta = "flex items-center justify-between font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted";

const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd className="hidden rounded-xs border border-white/30 px-1.5 font-mono text-[11px] text-white/80 lg:inline-block">{children}</kbd>
);

export function Kiosk() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [controls, setControls] = useState(true);
  const qrUrl = useSyncExternalStore(noSubscribe, qrSnapshot, qrServerSnapshot);
  const clock = useSyncExternalStore(subscribeClock, clockSnapshot, clockServerSnapshot);
  useWakeLock();

  // Progress bar dan timecode digerakkan langsung lewat ref tiap frame, tanpa render ulang React.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = videoRef.current;
      if (v && v.duration > 0) {
        if (barRef.current) barRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
        const text = `${timecode(v.currentTime)} / ${timecode(v.duration)}`;
        if (timeRef.current && timeRef.current.textContent !== text) timeRef.current.textContent = text;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => {});
    else v.pause();
  }, []);
  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (v) v.muted = !v.muted;
  }, []);
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void document.documentElement.requestFullscreen().catch(() => {});
  }, []);
  const openDemo = useCallback(() => router.push("/dashboard"), [router]);

  // Kontrol muncul saat kursor bergerak dan hilang lagi setelah 3 detik diam.
  const hideTimer = useRef<number | undefined>(undefined);
  const wake = useCallback(() => {
    setControls(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setControls(false), CONTROLS_IDLE_MS);
  }, []);

  useEffect(() => {
    hideTimer.current = window.setTimeout(() => setControls(false), CONTROLS_IDLE_MS);
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === " " || e.code === "Space") {
        // Spasi pada tombol yang sedang fokus biarkan menekan tombol itu sendiri.
        if (document.activeElement instanceof HTMLButtonElement || document.activeElement instanceof HTMLAnchorElement) return;
        e.preventDefault();
        togglePlay();
      } else if (key === "m") toggleMute();
      else if (key === "f") toggleFullscreen();
      else if (key === "d") openDemo();
      else return;
      wake();
    };
    document.addEventListener("fullscreenchange", onFs);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(hideTimer.current);
      document.removeEventListener("fullscreenchange", onFs);
      window.removeEventListener("keydown", onKey);
    };
  }, [togglePlay, toggleMute, toggleFullscreen, openDemo, wake]);

  const button =
    "inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xs border border-white/25 bg-[#141816]/90 px-4 text-sm font-semibold text-[#F6F4EE] transition-colors hover:bg-[#0E3A26] active:bg-black";

  return (
    <main
      onPointerMove={wake}
      onPointerDown={wake}
      // Mulai lg: kiosk 2 kolom yang pas satu layar. Di bawahnya: satu kolom yang bisa di-scroll.
      className={`grid min-h-dvh w-full grid-cols-1 overflow-x-hidden bg-[#F6F4EE] text-ink lg:h-dvh lg:grid-cols-[62fr_38fr] lg:overflow-hidden ${controls ? "" : "lg:cursor-none"}`}
    >
      <section className="flex min-h-0 min-w-0 flex-col border-b border-ink/15 lg:border-r lg:border-b-0" aria-label="Video promosi Monetta">
        <header className="flex h-10 shrink-0 items-center justify-between border-b border-ink/15 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            {/* Titik hijau menandai video sedang diputar; diam saat dijeda. */}
            <span className={`size-2 bg-[#7EE8A5] ${playing ? "motion-safe:animate-live" : "opacity-40"}`} aria-hidden />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              Monetta<span className="hidden sm:inline"> · Personal money management</span>
            </span>
          </div>
          <span className="num text-sm font-medium" aria-label={`Jam ${clock} WIB`}>
            {clock} WIB
          </span>
        </header>

        <div className="relative p-4 lg:grid lg:min-h-0 lg:flex-1 lg:place-items-center lg:p-6 lg:[container-type:size]">
          {/* Bingkai ala monitor galeri: baris metadata tipis di atas dan bawah frame video. */}
          <div className="w-full lg:w-[min(100cqw,calc((100cqh_-_56px)*16/9))]">
          <div className={`${meta} h-7 pb-2`}>
            <span>Product reel · 00:32 loop</span>
            <span className="hidden sm:inline">Monetta · Exhibition mode</span>
          </div>
          <div className="relative border border-ink/25 bg-[#141816]" style={{ aspectRatio: "16 / 9" }}>
            <video
              ref={videoRef}
              src={VIDEO_SRC}
              className="block size-full object-contain"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
              aria-label="Video promosi Monetta, 32 detik"
            />
            {/* Progress 2px menimpa garis bawah bingkai, sejajar tepi kiri dan kanannya. */}
            <div className="absolute -inset-x-px -bottom-px h-0.5 bg-ink/30" aria-hidden>
              <div ref={barRef} className="h-full origin-left bg-[#12734A]" style={{ transform: "scaleX(0)" }} />
            </div>
          </div>
          <div className={`${meta} h-7 pt-2`}>
            <span>16:9 · 1920×1080 · 60 fps</span>
            <span ref={timeRef} className="num">
              00:00 / 00:32
            </span>
          </div>
          </div>

          <div
            // Di mobile kontrol selalu tampil di bawah video; mulai lg melayang dan hilang sendiri saat diam.
            className={`mt-3 flex flex-wrap justify-center gap-2 transition-opacity duration-300 lg:absolute lg:inset-x-0 lg:bottom-10 lg:mt-0 lg:focus-within:pointer-events-auto lg:focus-within:opacity-100 ${
              controls ? "" : "lg:pointer-events-none lg:opacity-0"
            }`}
          >
            <button type="button" className={button} onClick={togglePlay} aria-label={playing ? "Jeda video" : "Putar video"}>
              {playing ? "Jeda" : "Putar"} <Kbd>Spasi</Kbd>
            </button>
            <button type="button" className={button} onClick={toggleMute} aria-pressed={!muted}>
              {muted ? "Nyalakan suara" : "Matikan suara"} <Kbd>M</Kbd>
            </button>
            <button type="button" className={button} onClick={toggleFullscreen} aria-pressed={fullscreen}>
              {fullscreen ? "Keluar layar penuh" : "Layar penuh"} <Kbd>F</Kbd>
            </button>
            <Link href="/dashboard" prefetch={false} className={button}>
              Buka demo app <Kbd>D</Kbd>
            </Link>
          </div>
        </div>

        <Ticker />
      </section>

      <aside className="flex min-w-0 flex-col gap-6 bg-[#0E3A26] px-5 py-8 text-[#F6F4EE] sm:px-8 lg:min-h-0 lg:gap-[3.2vh] lg:px-[clamp(24px,3vw,56px)] lg:py-[clamp(22px,3.6vh,44px)]">
        <div>
          <div className="flex items-center gap-3">
            {/* Badge krem: badan M yang hijau tua menyaru dengan latar Deep Forest. */}
            <span className="rounded-[2px] bg-[#F6F4EE] p-1.5">
              <Image src="/logo-transparent.png" alt="" width={56} height={56} priority className="block size-[clamp(30px,4.4vh,48px)]" />
            </span>
            <span className="text-[clamp(22px,3.2vh,34px)] font-extrabold tracking-[-0.03em]">Monetta</span>
          </div>
          <h1 className="mt-[2.4vh] pb-[0.1em] text-[clamp(30px,4.6vh,52px)] font-extrabold leading-[1.18] tracking-[-0.03em]">
            Tahu ke mana <span className="text-[#7EE8A5]">uangmu pergi.</span>
          </h1>
        </div>

        {/* Modul QR selebar panel: QR sebesar mungkin di kiri, ajakan dan alamat di kanan. */}
        <div className="flex flex-col items-start gap-4 border border-white/15 bg-white/[0.03] p-4 sm:flex-row sm:items-center lg:min-h-0 lg:flex-1 lg:gap-[clamp(14px,1.6vw,28px)] lg:[container-type:size]">
          <div className="box-border aspect-square w-[clamp(160px,46vw,240px)] shrink-0 bg-[#F6F4EE] p-2 lg:w-[min(100cqh,60cqw)]">
            {qrUrl ? (
              // Level L: URL pendek muat di QR versi 2 (25 modul), jadi tiap modul lebih besar dan terbaca dari lebih jauh.
              <QRCodeSVG value={qrUrl} level="L" marginSize={2} bgColor="#F6F4EE" fgColor="#141816" title={`QR ke ${shortUrl(qrUrl)}`} className="block size-full" />
            ) : (
              <div className="grid size-full place-items-center font-mono text-xs uppercase tracking-[0.14em] text-muted">Menyiapkan QR</div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-2 lg:gap-[1.4vh]">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F6F4EE]/75">Coba langsung</p>
            <p className="text-[clamp(14px,2vh,21px)] font-semibold leading-snug">Scan QR pakai kamera HP, langsung jalan di browser tanpa install</p>
            <p className="num text-[clamp(14px,2vh,21px)] font-semibold text-[#7EE8A5] [overflow-wrap:anywhere]">{qrUrl ? shortUrl(qrUrl) : "\u00a0"}</p>
            <span className="whitespace-nowrap rounded-[2px] border border-white/25 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#F6F4EE]/80">
              PWA · Mobile ready
            </span>
            {/* Pengunjung yang membuka halaman ini di HP tidak bisa men-scan layarnya sendiri. */}
            {qrUrl ? (
              <a
                href={qrUrl}
                className="mt-1 inline-flex min-h-11 cursor-pointer items-center rounded-[2px] bg-[#7EE8A5] px-4 text-sm font-semibold text-[#0E3A26] transition-colors hover:bg-[#F6F4EE] active:bg-white lg:hidden"
              >
                Buka Monetta
              </a>
            ) : null}
          </div>
        </div>

        <div className="grid shrink-0 grid-cols-2 border-y border-white/15">
          <div className="border-r border-white/15 py-[1.6vh] pr-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F6F4EE]/75">Gratis</p>
            <p className="num mt-1 text-[clamp(20px,2.8vh,30px)] font-semibold">Rp 0</p>
            <p className="mt-1 text-[clamp(13px,1.7vh,16px)] leading-snug text-[#F6F4EE]/80">Catat, Cash Flow, Anggaran, Tabungan</p>
          </div>
          <div className="relative bg-[#E3A21A]/[0.07] px-4 py-[1.6vh]">
            <span className="absolute inset-x-0 -top-px h-[3px] bg-[#E3A21A]" aria-hidden />
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E3A21A]">Premium</p>
            <p className="num mt-1 text-[clamp(20px,2.8vh,30px)] font-semibold">
              <span className="whitespace-nowrap">Rp 15.000</span>
              <span className="text-[0.6em] font-medium text-[#F6F4EE]/75">/bln</span>
            </p>
            <p className="mt-1 text-[clamp(13px,1.7vh,16px)] leading-snug text-[#F6F4EE]/80">Budget Alert, Analisis, Laporan PDF</p>
          </div>
        </div>

        <footer className="flex shrink-0 items-center justify-between font-mono text-[clamp(12px,1.6vh,15px)] text-[#F6F4EE]/75">
          <span>@OfficialMonetta</span>
          <span>www.monetta.com</span>
        </footer>
      </aside>
    </main>
  );
}
