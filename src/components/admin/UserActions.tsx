"use client";

import { grantPremium, revokePremium } from "@/actions/admin";
import { ActionForm } from "@/components/ui/ActionForm";

export function UserActions({
  userId,
  email,
  active,
  isSelf,
}: {
  userId: string;
  email: string;
  active: boolean;
  isSelf: boolean;
}) {
  const id = <input type="hidden" name="user_id" value={userId} />;
  // Akun admin yang sedang login tidak diberi tombol cabut atau perpanjang supaya tidak kepencet.
  if (isSelf && active) return <p className="text-sm text-muted">Akunmu sendiri, tidak bisa diubah dari sini.</p>;
  return (
    <div className="flex flex-wrap items-start gap-2">
      <ActionForm
        action={grantPremium}
        className="space-y-1"
        confirmText={`${active ? "Perpanjang" : "Aktifkan"} premium 30 hari untuk ${email}?`}
        submitClassName={active ? "btn-outline" : "btn-primary"}
        submitLabel={active ? "Perpanjang +30 Hari" : "Aktifkan Premium (30 Hari)"}
      >
        {id}
      </ActionForm>
      {active && (
        <ActionForm
          action={revokePremium}
          className="space-y-1"
          confirmText={`Cabut premium ${email}? Sisa masa aktifnya hilang.`}
          submitClassName="btn border border-danger text-danger-ink hover:bg-danger hover:text-white"
          submitLabel="Cabut Premium"
        >
          {id}
        </ActionForm>
      )}
    </div>
  );
}
