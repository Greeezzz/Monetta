export type Role = "USER" | "ADMIN";
export type Plan = "FREE" | "PREMIUM";
export type TxType = "INCOME" | "EXPENSE";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  plan: Plan;
  premium_until: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TxType;
  amount: number;
  category: string;
  date: string;
  note: string;
  created_at: string;
}

export interface Budget {
  id: string;
  category: string;
  limit_amount: number;
  month: string;
}

export interface SavingGoal {
  id: string;
  title: string;
  target_amount: number;
  current_amount: number;
}

export interface ActionState {
  ok?: boolean;
  error?: string;
  message?: string;
}
