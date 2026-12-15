import type { NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/proxy";

export function proxy(request: NextRequest) {
  return updateSession(request);
}

// Aset statis, file metadata, dan layar pameran /display tidak butuh sesi, jadi tidak perlu memanggil Supabase.
// Request prefetch sengaja tetap lewat sini: token yang kedaluwarsa harus disegarkan
// sebelum layout membaca profil, kalau tidak hasil prefetch bisa berupa redirect ke /login.
export const config = {
  matcher: [
    "/((?!_next/|manifest.webmanifest|favicon.ico|robots.txt|sitemap.xml|icons/|images/|video/|display(?:/|$)|.*\\.(?:png|jpg|jpeg|svg|ico|webp|avif|gif|woff2?|txt|xml|mp4|webm)$).*)",
  ],
};
