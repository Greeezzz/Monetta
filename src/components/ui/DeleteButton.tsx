"use client";

import { deleteRecord } from "@/actions/finance";
import { ActionForm } from "./ActionForm";

export function DeleteButton({
  table,
  id,
  name,
}: {
  table: "transactions" | "budgets" | "saving_goals";
  id: string;
  name: string;
}) {
  return (
    <ActionForm
      action={deleteRecord}
      className="inline-flex flex-col items-end"
      confirmText={`Hapus ${name}? Ini tidak bisa dibatalkan.`}
      submitClassName="btn-text hover:text-danger-ink"
      submitLabel={
        <>
          Hapus<span className="sr-only"> {name}</span>
        </>
      }
    >
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
    </ActionForm>
  );
}
