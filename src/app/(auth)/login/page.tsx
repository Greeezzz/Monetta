import type { Metadata } from "next";
import { AuthForm } from "@/components/ui/AuthForm";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { konfirmasi } = await searchParams;
  return (
    <>
      {konfirmasi === "gagal" && (
        <p role="alert" className="mb-3 rounded-sm border border-coin p-3 text-sm">
          Link konfirmasi sudah tidak berlaku. Kalau akunmu sudah aktif, langsung masuk saja.
        </p>
      )}
      <AuthForm mode="login" />
    </>
  );
}
