export type AccountType = "depository" | "credit" | "loan" | "investment";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  subtype: string;
  current: number | null;
  available: number | null;
  limit: number | null;
  currency: string;
}

/** Plaid convention: positive amount = money out, negative = money in. */
export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  account: string;
  amount: number;
  category: string;
  pending: boolean;
}

export interface Period {
  start: string;
  end: string;
  label: string;
}
