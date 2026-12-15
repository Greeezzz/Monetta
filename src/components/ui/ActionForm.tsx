"use client";

import { startTransition, useActionState, type ReactNode } from "react";
import type { ActionState } from "@/lib/types";

type Action = (state: ActionState, form: FormData) => Promise<ActionState>;

/**
 * Form untuk Server Action dengan pesan error/sukses. Memakai onSubmit supaya
 * isian tidak di-reset React saat action mengembalikan error.
 */
export function ActionForm({
  action,
  children,
  submitLabel,
  submitClassName = "btn-primary w-full",
  confirmText,
  onSuccess,
  className = "space-y-3",
  showMessage = true,
}: {
  action: Action;
  children?: ReactNode;
  submitLabel: ReactNode;
  submitClassName?: string;
  confirmText?: string;
  onSuccess?: () => void;
  className?: string;
  showMessage?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(async (prev: ActionState, form: FormData) => {
    const result = await action(prev, form);
    if (result?.ok) onSuccess?.();
    return result;
  }, {});

  return (
    <form
      method="post"
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (confirmText && !window.confirm(confirmText)) return;
        const form = new FormData(event.currentTarget);
        startTransition(() => dispatch(form));
      }}
    >
      {children}
      {state?.error && (
        <p role="alert" className="text-sm font-medium text-danger-ink">
          {state.error}
        </p>
      )}
      {showMessage && state?.ok && state.message && (
        <p role="status" className="text-sm font-medium text-income-ink">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className={submitClassName}>
        {pending ? "Sebentar…" : submitLabel}
      </button>
    </form>
  );
}
