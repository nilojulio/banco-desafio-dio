import { ACCOUNTS, TRANSACTIONS, DATA_PERIOD } from "./data";
import type { Account, Period, Transaction } from "./types";

/** Illustrative fixed exchange rate. Change it only here. */
export const BRL_RATE = 5.5;

export const CATEGORY_LABELS: Record<string, string> = {
  TRANSFER_OUT: "Transferências de saída",
  TRANSFER_IN: "Transferências de entrada",
  LOAN_PAYMENTS: "Pagamento de empréstimos/dívidas",
  FOOD_AND_DRINK: "Alimentação e bebidas",
  TRANSPORTATION: "Transporte",
  RENT_AND_UTILITIES: "Aluguel e contas",
  TRAVEL: "Viagens",
  GENERAL_MERCHANDISE: "Mercadorias em geral",
  PERSONAL_CARE: "Cuidados pessoais",
};

export const categoryLabel = (c: string) => CATEGORY_LABELS[c] ?? (c || "Não informado");

/** Categories that are outflows but not consumption. */
export const NON_CONSUMPTION: Record<string, string> = {
  TRANSFER_OUT: "Não é consumo",
  TRANSFER_IN: "Não é consumo",
  LOAN_PAYMENTS: "Dívida · fora do consumo",
};

export const INVESTMENT_SUBTYPES = ["cd", "ira", "401k"];

export const round2 = (n: number) => Math.round(n * 100) / 100;
export const sum = (xs: number[]) => round2(xs.reduce((a, b) => a + b, 0));

export function getAccounts(): Account[] {
  return ACCOUNTS;
}

export function filterTransactions(opts: {
  period?: Period | null;
  account?: string | null;
  category?: string | null;
  merchant?: string | null;
} = {}): Transaction[] {
  return TRANSACTIONS.filter((t) => {
    if (opts.period && (t.date < opts.period.start || t.date > opts.period.end)) return false;
    if (opts.account && t.account !== opts.account) return false;
    if (opts.category && t.category !== opts.category) return false;
    if (opts.merchant && !t.description.toLowerCase().includes(opts.merchant.toLowerCase())) return false;
    return true;
  }).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function latest(n = 5, txs = filterTransactions()) {
  return txs.slice(0, n);
}

export interface Totals {
  outflow: number;
  inflow: number;
  confirmed: number;
  pending: number;
  pendingOutflow: number;
  pendingInflow: number;
}

export function totals(txs: Transaction[]): Totals {
  const conf = txs.filter((t) => !t.pending);
  const pend = txs.filter((t) => t.pending);
  return {
    outflow: sum(conf.filter((t) => t.amount > 0).map((t) => t.amount)),
    inflow: sum(conf.filter((t) => t.amount < 0).map((t) => -t.amount)),
    confirmed: conf.length,
    pending: pend.length,
    pendingOutflow: sum(pend.filter((t) => t.amount > 0).map((t) => t.amount)),
    pendingInflow: sum(pend.filter((t) => t.amount < 0).map((t) => -t.amount)),
  };
}

export interface CategoryRow {
  category: string;
  label: string;
  count: number;
  total: number;
  note: string | null;
}

/** All confirmed outflows grouped by category, biggest first. */
export function outflowByCategory(txs: Transaction[]): CategoryRow[] {
  const map = new Map<string, { count: number; values: number[] }>();
  for (const t of txs) {
    if (t.pending || t.amount <= 0) continue;
    const e = map.get(t.category) ?? { count: 0, values: [] };
    e.count++;
    e.values.push(t.amount);
    map.set(t.category, e);
  }
  return [...map.entries()]
    .map(([category, e]) => ({
      category,
      label: categoryLabel(category),
      count: e.count,
      total: sum(e.values),
      note: NON_CONSUMPTION[category] ?? null,
    }))
    .sort((a, b) => b.total - a.total);
}

export function spendingSummary(txs: Transaction[]) {
  const rows = outflowByCategory(txs);
  const pick = (c: string) => sum(rows.filter((r) => r.category === c).map((r) => r.total));
  const all = sum(rows.map((r) => r.total));
  const consumption = sum(rows.filter((r) => !r.note).map((r) => r.total));
  return { rows, all, consumption, transfers: pick("TRANSFER_OUT"), loans: pick("LOAN_PAYMENTS") };
}

export function balanceGroups() {
  const cash = ACCOUNTS.filter((a) => a.type === "depository" && !INVESTMENT_SUBTYPES.includes(a.subtype));
  const investments = ACCOUNTS.filter((a) => INVESTMENT_SUBTYPES.includes(a.subtype));
  const debts = ACCOUNTS.filter((a) => a.type === "credit" || a.type === "loan");
  const limits = debts.filter((a) => a.limit !== null);
  return {
    cash,
    investments,
    debts,
    limits,
    cashAvailable: sum(cash.map((a) => a.available ?? 0)),
    investmentsTotal: sum(investments.map((a) => a.current ?? 0)),
    debtTotal: sum(debts.map((a) => a.current ?? 0)),
  };
}

export const DATA_RANGE = DATA_PERIOD;
