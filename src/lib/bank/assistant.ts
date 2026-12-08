/**
 * Rule-based answers computed in the browser (no AI, no backend).
 * Every number comes from finance.ts over the local data.
 */
import { REFERENCE_DATE, DATA_PERIOD } from "./data";
import {
  balanceGroups,
  categoryLabel,
  filterTransactions,
  getAccounts,
  latest,
  spendingSummary,
  sum,
  totals,
} from "./finance";
import { formatDate, formatUSD } from "./format";
import type { Account, Period, Transaction } from "./types";

export type Block =
  | { type: "accounts"; accounts: Account[] }
  | { type: "balances"; groups: ReturnType<typeof balanceGroups> }
  | { type: "stats"; items: { label: string; value: number; hint?: string }[] }
  | { type: "transactions"; rows: Transaction[] }
  | { type: "categories"; summary: ReturnType<typeof spendingSummary> }
  | { type: "suggestions"; items: string[] };

export interface Reply {
  text: string;
  blocks: Block[];
  scope?: string;
}

export const SUGGESTIONS = [
  "Mostrar minhas contas",
  "Consultar meus saldos",
  "Ver minhas últimas transações",
  "Quanto gastei com alimentação?",
  "Resumir minhas movimentações",
];

export const GREETING = "Olá! Sou o Nilo, do Banco Desafio DIO. O que você quer entender sobre suas finanças?";

export const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();

const has = (t: string, ...words: string[]) => words.some((w) => t.includes(w));

const ACCOUNT_ALIASES: [string, string[]][] = [
  ["Plaid Business Credit Card", ["business credit card", "cartao empresarial", "cartao de credito empresarial", "cartao business"]],
  ["Plaid Home Equity Line of Credit", ["home equity", "heloc", "linha de credito"]],
  ["Plaid Cash Management", ["cash management"]],
  ["Plaid Money Market", ["money market"]],
  ["Plaid Credit Card", ["credit card", "cartao de credito", "cartao"]],
  ["Plaid Student Loan", ["student loan", "estudantil"]],
  ["Plaid Auto Loan", ["auto loan", "financiamento do carro", "financiamento de veiculo"]],
  ["Plaid Mortgage", ["mortgage", "hipoteca", "financiamento imobiliario"]],
  ["Plaid Checking", ["checking", "conta corrente", "corrente"]],
  ["Plaid Saving", ["saving", "poupanca"]],
  ["Plaid 401k", ["401k"]],
  ["Plaid IRA", ["ira"]],
  ["Plaid HSA", ["hsa"]],
  ["Plaid CD", [" cd", "cd "]],
];

export function detectAccount(t: string): string | null {
  const padded = ` ${t} `;
  for (const [name, aliases] of ACCOUNT_ALIASES) {
    if (aliases.some((a) => (a.trim().length <= 3 ? new RegExp(`\\b${a.trim()}\\b`).test(t) : padded.includes(a)))) return name;
  }
  return null;
}

const CATEGORY_WORDS: [string, string[]][] = [
  ["FOOD_AND_DRINK", ["alimenta", "comida", "restaurante", "bebida", "lanche", "cafe"]],
  ["TRANSPORTATION", ["transporte", "locomo", "bicicleta"]],
  ["TRAVEL", ["viage", "passage", "aere", "voo"]],
  ["RENT_AND_UTILITIES", ["aluguel", "contas de casa", "utilidades", "moradia"]],
  ["GENERAL_MERCHANDISE", ["mercadoria", "eletronic"]],
  ["PERSONAL_CARE", ["cuidado", "academia", "escalada", "bem-estar"]],
  ["LOAN_PAYMENTS", ["pagamento de emprestimo", "pagamentos de emprestimo", "pagamento de divida", "parcela"]],
  ["TRANSFER_OUT", ["transferencias de saida", "transferencia de saida", "transferencias enviadas"]],
  ["TRANSFER_IN", ["transferencias de entrada", "transferencia de entrada", "juros"]],
];

export function detectCategory(t: string): string | null {
  for (const [c, words] of CATEGORY_WORDS) if (has(t, ...words)) return c;
  return null;
}

const MERCHANTS = ["uber", "starbucks", "mcdonald", "kfc", "united airlines", "united", "sparkfun", "touchstone", "tectra", "madison", "gusto"];

export function detectMerchant(t: string): string | null {
  const m = MERCHANTS.find((x) => t.includes(x));
  return m === "united airlines" ? "united" : m ?? null;
}

const MONTHS = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const iso = (d: Date) => d.toISOString().slice(0, 10);
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** Periods are relative to the fixed REFERENCE_DATE, never the browser date. */
export function detectPeriod(t: string, ref = REFERENCE_DATE): Period | null {
  const ry = Number(ref.slice(0, 4));
  const rm = Number(ref.slice(5, 7));
  const days = t.match(/ultim[oa]s? (\d+) dias/);
  if (days) {
    const n = Number(days[1]);
    const start = new Date(`${ref}T00:00:00Z`);
    start.setUTCDate(start.getUTCDate() - (n - 1));
    return { start: iso(start), end: ref, label: `últimos ${n} dias` };
  }
  if (has(t, "ultima semana", "ultimos 7 dias", "esta semana")) {
    const start = new Date(`${ref}T00:00:00Z`);
    start.setUTCDate(start.getUTCDate() - 6);
    return { start: iso(start), end: ref, label: "últimos 7 dias" };
  }
  if (has(t, "hoje")) return { start: ref, end: ref, label: "hoje" };
  if (has(t, "este mes", "esse mes", "neste mes", "nesse mes", "mes atual")) {
    return { start: `${ry}-${String(rm).padStart(2, "0")}-01`, end: ref, label: "este mês" };
  }
  if (has(t, "mes passado", "ultimo mes", "mes anterior")) {
    const y = rm === 1 ? ry - 1 : ry;
    const m = rm === 1 ? 12 : rm - 1;
    const mm = String(m).padStart(2, "0");
    return { start: `${y}-${mm}-01`, end: `${y}-${mm}-${lastDay(y, m)}`, label: "mês passado" };
  }
  const idx = MONTHS.findIndex((m) => new RegExp(`\\b${m}\\b`).test(t));
  if (idx >= 0) {
    const m = idx + 1;
    const y = m > rm ? ry - 1 : ry;
    const mm = String(m).padStart(2, "0");
    return { start: `${y}-${mm}-01`, end: `${y}-${mm}-${lastDay(y, m)}`, label: `${MONTHS[idx] === "marco" ? "março" : MONTHS[idx]} de ${y}` };
  }
  return null;
}

function scopeOf(txs: Transaction[], period: Period | null) {
  const p = period ?? { start: DATA_PERIOD.start, end: DATA_PERIOD.end };
  const t = totals(txs);
  const pend = t.pending ? `, ${t.pending} pendente(s) fora dos totais` : ", nenhuma pendente";
  return `Base: ${txs.length} transação(ões) de ${formatDate(p.start)} a ${formatDate(p.end)} (${t.confirmed} confirmada(s)${pend}). Dados fictícios do Plaid Sandbox.`;
}

function outOfRange(period: Period | null): boolean {
  return !!period && (period.end < DATA_PERIOD.start || period.start > DATA_PERIOD.end);
}

function noData(what: string, period: Period | null): Reply {
  const range = `${formatDate(DATA_PERIOD.start)} a ${formatDate(DATA_PERIOD.end)}`;
  return {
    text: outOfRange(period)
      ? `Não tenho dados para o período pedido (${period!.label}). Os registros disponíveis vão de ${range}.`
      : `Não encontrei ${what}${period ? ` no período (${period.label})` : ""}. Os registros disponíveis vão de ${range}.`,
    blocks: [{ type: "suggestions", items: SUGGESTIONS }],
  };
}

/** Pedidos de operação — sem acento, em qualquer posição da frase. */
const OPERATION_WORDS = [
  "pix",
  "transferir",
  "transfira",
  "transferindo",
  "transferencia",
  "transferencias",
  "pagar",
  "pague",
  "pagamento",
  "pagamentos",
  "boleto",
  "emprestimo",
  "emprestimos",
  "investir",
  "sacar",
  "saque",
  "depositar",
  "aplicar",
  "aplicacao",
  "contratar",
  "solicitar",
  "pedir",
];

/**
 * Quando esses mesmos termos aparecem como assunto de uma consulta
 * ("gastos com pagamento de empréstimo", "minhas transferências de saída"),
 * não é um pedido de operação.
 */
const CONSULTING_WORDS = [
  "quanto",
  "gastei",
  "gastos",
  "gastar",
  "gastou",
  "resum",
  "extrato",
  "transac",
  "moviment",
  "saldo",
  "categor",
  "recebi",
  "enviadas",
  "recebidas",
  "entrada",
  "saidas",
  "consultar",
  "mostrar",
  "listar",
  "ver",
  "historico",
  "onde",
  "qual",
  "quais",
  "minhas",
  "meus",
  "devo",
];

const OPERATION_RE = new RegExp(`\\b(${OPERATION_WORDS.join("|")})\\b`);

export function isOperationRequest(t: string): boolean {
  if (!OPERATION_RE.test(t)) return false;
  return !has(t, ...CONSULTING_WORDS);
}

export function answer(input: string): Reply {
  const t = normalize(input);
  if (!t) return { text: "Escreva uma pergunta para eu poder ajudar.", blocks: [] };

  if (isOperationRequest(t)) {
    return {
      text: "Eu não faço operações bancárias como Pix, transferências ou pagamentos. Este é um app de demonstração só para consultar contas, saldos e gastos fictícios.",
      blocks: [{ type: "suggestions", items: SUGGESTIONS }],
    };
  }

  const period = detectPeriod(t);
  const account = detectAccount(t);
  const category = detectCategory(t);
  const merchant = detectMerchant(t);

  if (/^(oi|ola|bom dia|boa tarde|boa noite|ajuda|help)\b/.test(t) || has(t, "o que voce faz", "o que voce sabe", "como funciona")) {
    return {
      text: "Posso mostrar suas contas, saldos (separando dinheiro, investimentos, dívidas e limites), transações por período ou conta, e gastos por categoria. Experimente:",
      blocks: [{ type: "suggestions", items: SUGGESTIONS }],
    };
  }

  // Balances
  if (has(t, "saldo", "quanto tenho", "dinheiro", "divida", "devo", "limite", "patrimonio", "investimento", "disponivel")) {
    const g = balanceGroups();
    if (account) {
      const a = getAccounts().find((x) => x.name === account)!;
      return {
        text: `Saldo da conta **${a.name}**:`,
        blocks: [{ type: "accounts", accounts: [a] }],
        scope: "Saldos conforme consulta de 08/12/2026. Em cartões e empréstimos, o saldo atual é dívida e o \"disponível\" é limite, não dinheiro.",
      };
    }
    return {
      text: `Você tem **${formatUSD(g.cashAvailable)}** de dinheiro disponível nas contas. Investimentos, dívidas e limites aparecem separados — não somo tudo como patrimônio.`,
      blocks: [
        { type: "stats", items: [
          { label: "Dinheiro disponível", value: g.cashAvailable, hint: `${g.cash.length} contas` },
          { label: "Investimentos", value: g.investmentsTotal, hint: "CD, IRA e 401k · fora do disponível" },
          { label: "Dívidas", value: g.debtTotal, hint: `${g.debts.length} cartões e empréstimos` },
        ] },
        { type: "balances", groups: g },
      ],
      scope: `Base: ${getAccounts().length} contas, saldos de 08/12/2026. Dados fictícios do Plaid Sandbox.`,
    };
  }

  // Accounts list
  if (/\bcontas?\b/.test(t) && !has(t, "contas de casa", "aluguel") && !has(t, "transac", "extrato", "gast", "moviment") && !account) {
    const accs = getAccounts();
    return {
      text: `Encontrei **${accs.length} contas**, todas em USD:`,
      blocks: [{ type: "accounts", accounts: accs }],
      scope: "Base: 14 contas do Plaid Sandbox (First Platypus Bank). Dados fictícios.",
    };
  }

  // Summary by category
  if (has(t, "resum", "moviment", "por categoria", "categorias", "onde gastei", "onde mais gastei", "maior gasto", "consumo", "visao geral", "panorama")) {
    if (outOfRange(period)) return noData("movimentações", period);
    const txs = filterTransactions({ period, account });
    if (!txs.length) return noData("movimentações", period);
    const tt = totals(txs);
    const s = spendingSummary(txs);
    const top = s.rows[0];
    return {
      text: `${period ? `Em ${period.label}` : "No período"}${account ? `, na conta ${account}` : ""}: saídas confirmadas de **${formatUSD(tt.outflow)}** e entradas de **${formatUSD(tt.inflow)}**. ${top ? `A maior categoria de saída é ${top.label} (${top.count} registros, ${formatUSD(top.total)}). ` : ""}Sem transferências e pagamentos de dívidas, o consumo real é **${formatUSD(s.consumption)}**.`,
      blocks: [
        { type: "stats", items: [
          { label: "Saídas confirmadas", value: tt.outflow },
          { label: "Entradas confirmadas", value: tt.inflow },
          { label: "Consumo real", value: s.consumption, hint: "sem transferências e dívidas" },
        ] },
        { type: "categories", summary: s },
      ],
      scope: scopeOf(txs, period),
    };
  }

  // Category or merchant spending
  if (category || merchant) {
    if (outOfRange(period)) return noData("gastos", period);
    const txs = filterTransactions({ period, account, category: merchant ? null : category, merchant });
    const what = merchant ? `com ${merchant === "mcdonald" ? "McDonald's" : merchant.charAt(0).toUpperCase() + merchant.slice(1)}` : `em ${categoryLabel(category!)}`;
    if (!txs.length) return noData(`transações ${what}`, period);
    const tt = totals(txs);
    const outs = txs.filter((x) => x.amount > 0 && !x.pending);
    const ins = txs.filter((x) => x.amount < 0 && !x.pending);
    let text = `Gastos ${what}${period ? ` em ${period.label}` : ""}${account ? ` na conta ${account}` : ""}: **${outs.length} registros, ${formatUSD(tt.outflow)}**.`;
    if (ins.length) text += ` Também houve ${ins.length} entrada(s) nessa categoria somando ${formatUSD(tt.inflow)} (reembolsos/créditos).`;
    if (category && !merchant && (category === "TRANSFER_OUT" || category === "LOAN_PAYMENTS")) text += " Esta categoria não conta como consumo.";
    return {
      text,
      blocks: [{ type: "transactions", rows: txs }],
      scope: scopeOf(filterTransactions({ period, account }), period),
    };
  }

  // Transactions
  if (has(t, "transac", "extrato", "ultim", "recente", "lancamento", "compras", "gastos", "gastei", "entradas", "saidas", "recebi") || period || account) {
    if (outOfRange(period)) return noData("transações", period);
    let txs = filterTransactions({ period, account });
    if (has(t, "entrada", "recebi")) txs = txs.filter((x) => x.amount < 0);
    else if (has(t, "saida")) txs = txs.filter((x) => x.amount > 0);
    if (!txs.length) return noData(`transações${account ? ` na conta ${account}` : ""}`, period);
    const onlyLatest = !period && has(t, "ultim", "recente");
    const rows = onlyLatest ? latest(5, txs) : txs;
    const tt = totals(txs);
    const text = onlyLatest
      ? `Estas são as **5 transações mais recentes**${account ? ` da conta ${account}` : ""}:`
      : `Encontrei **${txs.length} transações**${period ? ` em ${period.label}` : ""}${account ? ` na conta ${account}` : ""}. Saídas: ${formatUSD(tt.outflow)} · Entradas: ${formatUSD(tt.inflow)}.`;
    return { text, blocks: [{ type: "transactions", rows }], scope: scopeOf(txs, period) };
  }

  return {
    text: "Desculpe, não consegui entender essa pergunta com os dados que tenho. Consigo responder sobre contas, saldos, transações por período ou conta e gastos por categoria. Tente uma destas:",
    blocks: [{ type: "suggestions", items: SUGGESTIONS }],
  };
}

export { sum };
