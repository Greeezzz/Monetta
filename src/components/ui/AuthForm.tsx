"use client";

import Link from "next/link";
import { login, register } from "@/actions/auth";
import { ActionForm } from "./ActionForm";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  return (
    <>
      <h1 className="mb-4 text-xl font-extrabold">{isRegister ? "Buat akun Monetta" : "Masuk ke Monetta"}</h1>
      <ActionForm action={isRegister ? register : login} submitLabel={isRegister ? "Buat akun" : "Masuk"}>
        {isRegister && (
          <label className="block">
            <span className="label">Nama</span>
            <input name="full_name" required maxLength={100} autoComplete="name" className="input" />
          </label>
        )}
        <label className="block">
          <span className="label">Email</span>
          <input name="email" type="email" required autoComplete="email" className="input" />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={isRegister ? 8 : undefined}
            autoComplete={isRegister ? "new-password" : "current-password"}
            className="input"
          />
          {isRegister && <span className="mt-1 block text-xs text-muted">Minimal 8 karakter.</span>}
        </label>
      </ActionForm>
      <p className="mt-4 text-center text-sm text-muted">
        {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
        <Link href={isRegister ? "/login" : "/register"} className="font-bold text-forest underline underline-offset-4">
          {isRegister ? "Masuk" : "Daftar gratis"}
        </Link>
      </p>
    </>
  );
}
