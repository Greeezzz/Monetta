"use client";

import { addFunds, createGoal, saveBudget } from "@/actions/finance";
import { ActionForm } from "@/components/ui/ActionForm";
import { AmountInput } from "@/components/ui/AmountInput";
import { Modal } from "@/components/ui/Modal";
import { EXPENSE_CATEGORIES } from "@/lib/constants";

export function BudgetForm({ month }: { month: string }) {
  return (
    <Modal
      title="Atur anggaran"
      triggerClassName="btn-primary"
      trigger="Atur anggaran"
    >
      {(close) => (
        <ActionForm action={saveBudget} submitLabel="Simpan" onSuccess={close}>
          <input type="hidden" name="month" value={month} />
          <label className="block">
            <span className="label">Kategori</span>
            <select name="category" className="input">
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <AmountInput label="Batas per bulan" />
          <p className="text-xs text-muted">Kalau kategorinya sudah punya anggaran, batasnya diganti.</p>
        </ActionForm>
      )}
    </Modal>
  );
}

export function GoalForm() {
  return (
    <Modal
      title="Target tabungan baru"
      triggerClassName="btn-primary"
      trigger="Buat target"
    >
      {(close) => (
        <ActionForm action={createGoal} submitLabel="Simpan" onSuccess={close}>
          <label className="block">
            <span className="label">Nama target</span>
            <input name="title" required maxLength={80} placeholder="Misal: Dana Darurat" className="input" />
          </label>
          <AmountInput label="Nominal target" />
        </ActionForm>
      )}
    </Modal>
  );
}

export function AddFundsForm({ goalId, title }: { goalId: string; title: string }) {
  return (
    <Modal title={`Tambah dana: ${title}`} triggerClassName="btn-outline" trigger="Tambah dana">
      {(close) => (
        <ActionForm action={addFunds} submitLabel="Tambahkan" onSuccess={close}>
          <input type="hidden" name="id" value={goalId} />
          <AmountInput label="Nominal" />
        </ActionForm>
      )}
    </Modal>
  );
}
