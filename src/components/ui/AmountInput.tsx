"use client";

import { useState } from "react";

const group = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export function AmountInput({ label, defaultValue }: { label: string; defaultValue?: number }) {
  const [value, setValue] = useState(defaultValue ? group(String(defaultValue)) : "");
  return (
    <label className="block">
      <span className="label">{label}</span>
      <span className="relative block">
        <span className="absolute inset-y-0 left-3 flex items-center text-sm text-muted">Rp</span>
        <input
          name="amount"
          inputMode="numeric"
          autoComplete="off"
          required
          placeholder="0"
          value={value}
          onChange={(e) => setValue(group(e.target.value.replace(/\D/g, "").slice(0, 13)))}
          className="input pl-10"
        />
      </span>
    </label>
  );
}
