import { AppNav } from "@/components/layout/AppNav";
import { requireUser } from "@/lib/dal";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { profile, isPremium } = await requireUser();
  return (
    <>
      <AppNav
        name={profile.full_name || profile.email}
        isPremium={isPremium}
        isAdmin={profile.role === "ADMIN"}
      />
      <main className="px-4 pt-6 pb-28 lg:ml-60 lg:px-10 lg:pt-10 lg:pb-12 print:m-0 print:p-0">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </>
  );
}
