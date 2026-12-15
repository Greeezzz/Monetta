import type { Metadata } from "next";
import { UserActions } from "@/components/admin/UserActions";
import { EmptyState, PageHeader, PremiumBadge } from "@/components/ui";
import { requireAdmin } from "@/lib/dal";
import { formatTimestamp } from "@/lib/date";
import { isUserPremium } from "@/lib/premium";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = { title: "Admin" };

const LIMIT = 50;

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const { supabase, profile } = await requireAdmin();
  const { q } = await searchParams;
  // Karakter yang punya arti khusus di filter PostgREST dibuang.
  const search = typeof q === "string" ? q.replace(/[,()"'\\%*:]/g, "").trim().slice(0, 100) : "";

  let query = supabase.from("profiles").select("*", { count: "exact" });
  if (search) query = query.or(`email.ilike.*${search}*,full_name.ilike.*${search}*`);
  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .limit(LIMIT)
    .returns<Profile[]>();
  if (error) throw new Error(`Gagal memuat pengguna: ${error.message}`);

  return (
    <>
      <PageHeader title="Admin" description="Kelola paket Premium pengguna." />
      <form action="/admin" className="mb-4 flex gap-2">
        <label className="flex-1">
          <span className="sr-only">Cari nama atau email</span>
          <input key={search} name="q" defaultValue={search} placeholder="Cari nama atau email" className="input" />
        </label>
        <button type="submit" className="btn-primary">
          Cari
        </button>
      </form>
      <p className="mb-2 text-sm text-muted">
        <span className="num">{count ?? data.length}</span> pengguna
        {(count ?? 0) > LIMIT && `, menampilkan ${LIMIT} terbaru. Pakai pencarian untuk yang lain.`}
      </p>
      {data.length === 0 ? (
        <EmptyState title="Pengguna tidak ditemukan">Coba kata kunci lain, atau kosongkan kolom cari untuk melihat semuanya.</EmptyState>
      ) : (
        <ul className="divide-y divide-line border-t border-ink">
          {data.map((user) => {
            const active = isUserPremium(user);
            return (
              <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0">
                  <p className="font-bold">
                    {user.full_name || "(tanpa nama)"}
                    {user.role === "ADMIN" && <span className="ml-2 text-xs font-semibold text-muted">Admin</span>}
                  </p>
                  <p className="text-sm break-all text-muted">{user.email}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                    {active ? (
                      <PremiumBadge />
                    ) : (
                      <span className="rounded-xs bg-line px-1.5 py-px text-[11px] font-bold">Free</span>
                    )}
                    <span className="num">
                      {user.premium_until
                        ? `${active ? "Sampai" : "Berakhir"} ${formatTimestamp(user.premium_until)}`
                        : "Belum pernah Premium"}
                    </span>
                  </p>
                </div>
                <UserActions userId={user.id} email={user.email} active={active} isSelf={user.id === profile.id} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
