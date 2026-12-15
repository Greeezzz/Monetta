import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnv } from "./env";

const AUTH_PAGES = ["/login", "/register"];

/** Segarkan sesi Supabase dan jaga route. Cek di server tetap dilakukan lagi di DAL. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = supabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });

  // Jangan menaruh kode di antara createServerClient dan getClaims.
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;

  const redirectTo = (pathname: string) => {
    const redirect = NextResponse.redirect(new URL(pathname, request.url));
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  };

  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/auth/")) return response;
  if (AUTH_PAGES.includes(pathname)) return userId ? redirectTo("/dashboard") : response;
  if (!userId) return redirectTo("/login");

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();
    if (profile?.role !== "ADMIN") return redirectTo("/dashboard");
  }

  return response;
}
