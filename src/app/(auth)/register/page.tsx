import type { Metadata } from "next";
import { AuthForm } from "@/components/ui/AuthForm";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
