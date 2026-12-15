"use client";

import { useState } from "react";
import { saveTransaction } from "@/actions/finance";
import { ActionForm } from "@/components/ui/ActionForm";
import { AmountInput } from "@/components/ui/AmountInput";
import { Modal } from "@/components/ui/Modal";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/constants";
import type { Transaction, TxType } from "@/lib/types";

function Fields({ today, transaction }: { today: string; transaction?: Transaction }) {
  const [type, setType] = useState<TxType>(transaction?.type ?? "EXPENSE");
  const categories: readonly string[] = type === "INCOME" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <>
      {transaction && <input type="hidden" name="id" value={transaction.id} />}
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="sr-only">Jenis transaksi</legend>
        {(["EXPENSE", "INCOME"] as const).map((value) => (
          <label
            key={value}
            className={`btn border has-focus-visible:outline-2 ${
              type === value ? "border-forest bg-forest text-white" : "border-muted hover:bg-line"
            }`}
          >
            <input
              type="radio"
              name="type"
              value={value}
              checked={type === value}
              onChange={() => setType(value)}
              className="sr-only"
            />
            {value === "EXPENSE" ? "Pengeluaran" : "Pemasukan"}
          </label>
        ))}
      </fieldset>
      <AmountInput label="Nominal" defaultValue={transaction?.amount} />
      <label className="block">
        <span className="label">Kategori</span>
        <select key={type} name="category" required defaultValue={transaction?.category ?? categories[0]} className="input">
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">Tanggal</span>
        <input type="date" name="date" required defaultValue={transaction?.date ?? today} className="input" />
      </label>
      <label className="block">
        <span className="label">Keterangan (opsional)</span>
        <input name="note" maxLength={200} defaultValue={transaction?.note} placeholder="Misal: makan siang di kantin" className="input" />
      </label>
    </>
  );
}

export function TransactionModal({ today, transaction }: { today: string; transaction?: Transaction }) {
  return (
    <Modal
      title={transaction ? "Ubah transaksi" : "Tambah transaksi"}
      triggerClassName={transaction ? "btn-text hover:text-forest" : "btn-primary"}
      triggerLabel={transaction ? `Ubah transaksi ${transaction.category}` : undefined}
      trigger={transaction ? "Ubah" : "Tambah transaksi"}
    >
      {(close) => (
        <ActionForm action={saveTransaction} submitLabel="Simpan" onSuccess={close}>
          <Fields today={today} transaction={transaction} />
        </ActionForm>
      )}
    </Modal>
  );
}
