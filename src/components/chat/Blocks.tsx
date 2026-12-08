import { createContext, useContext } from "react";
import type { Block } from "@/lib/bank/assistant";
import { categoryLabel } from "@/lib/bank/finance";
import { formatBRL, formatDate, formatUSD } from "@/lib/bank/format";
import type { Account } from "@/lib/bank/types";
import { cn } from "@/lib/utils";

export const BrlContext = createContext(false);

export function Money({ value, className, signed, stack }: { value: number | null; className?: string | undefined; signed?: boolean; stack?: boolean }) {
  const brl = useContext(BrlContext);
  if (value === null) return <span className="text-muted-foreground">Não informado</span>;
  const v = signed ? Math.abs(value) : value;
  const prefix = signed ? (value > 0 ? "− " : "+ ") : "";
  return (
    <span className={cn("tabular-nums whitespace-nowrap", className)}>
      {prefix}
      {formatUSD(v)}
      {brl && <span className={cn("text-xs font-normal text-muted-foreground", stack ? "block" : "ml-1")}>({formatBRL(v)})</span>}
    </span>
  );
}

const TYPE_LABEL: Record<string, string> = {
  depository: "Conta de depósito",
  credit: "Cartão de crédito",
  loan: "Empréstimo",
  investment: "Investimento",
};

const SUBTYPE_LABEL: Record<string, string> = {
  checking: "Corrente",
  savings: "Poupança",
  cd: "CD (certificado de depósito)",
  "credit card": "Cartão de crédito",
  "money market": "Money market",
  ira: "IRA (aposentadoria)",
  "401k": "401k (aposentadoria)",
  student: "Estudantil",
  mortgage: "Hipoteca",
  hsa: "HSA (conta saúde)",
  "cash management": "Gestão de caixa",
  auto: "Veículo",
  "home equity": "Home equity",
};

function AccountsBlock({ accounts }: { accounts: Account[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {accounts.map((a) => {
        const isDebt = a.type === "credit" || a.type === "loan";
        return (
          <div key={a.id} className="rounded-xl border bg-card p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{a.name}</p>
                <p className="text-xs text-muted-foreground">
                  {TYPE_LABEL[a.type]} · {SUBTYPE_LABEL[a.subtype] ?? a.subtype} · {a.currency}
                </p>
              </div>
              {isDebt && <span className="shrink-0 rounded-full bg-debt/10 px-2 py-0.5 text-[11px] font-medium text-debt">Dívida</span>}
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-x-2 text-sm">
              <dt className="text-xs text-muted-foreground">{isDebt ? "Saldo devedor" : "Saldo atual"}</dt>
              <dt className="text-xs text-muted-foreground">{isDebt ? "Limite disponível" : "Disponível"}</dt>
              <dd><Money value={a.current} /></dd>
              <dd><Money value={a.available} /></dd>
              {a.limit !== null && (
                <>
                  <dt className="col-span-2 mt-1 text-xs text-muted-foreground">Limite total</dt>
                  <dd className="col-span-2"><Money value={a.limit} /></dd>
                </>
              )}
            </dl>
          </div>
        );
      })}
    </div>
  );
}

function Group({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card">
      <div className="border-b px-3 py-2">
        <p className="font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{note}</p>
      </div>
      <div className="divide-y">{children}</div>
    </div>
  );
}

function Row({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-2 text-sm">
      <span className="min-w-0 break-words">{name}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

function BalancesBlock({ groups: g }: { groups: Extract<Block, { type: "balances" }>["groups"] }) {
  return (
    <div className="grid gap-3">
      <Group title="Dinheiro disponível" note="Valor disponível em contas de depósito">
        {g.cash.map((a) => <Row key={a.id} name={a.name}><Money value={a.available} /></Row>)}
      </Group>
      <Group title="Investimentos" note="Saldos à parte, não somados ao dinheiro disponível">
        {g.investments.map((a) => <Row key={a.id} name={a.name}><Money value={a.current} /></Row>)}
      </Group>
      <Group title="Dívidas" note="Em cartões e empréstimos, o saldo atual é o quanto se deve">
        {g.debts.map((a) => <Row key={a.id} name={a.name}><Money value={a.current} className="text-debt" /></Row>)}
      </Group>
      <Group title="Limites de crédito" note="Limite disponível não é dinheiro seu">
        {g.limits.map((a) => (
          <Row key={a.id} name={a.name}>
            <span className="flex flex-col items-end text-xs">
              <span>Disponível: <Money value={a.available} /></span>
              <span className="text-muted-foreground">Total: <Money value={a.limit} /></span>
            </span>
          </Row>
        ))}
      </Group>
    </div>
  );
}

function TransactionsBlock({ rows }: { rows: Extract<Block, { type: "transactions" }>["rows"] }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <ul className="divide-y">
        {rows.map((t) => (
          <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 px-3 py-2 text-sm">
            <div className="min-w-0">
              <p className="truncate font-medium">{t.description || "Não informado"}</p>
              <p className="truncate text-xs text-muted-foreground">
                {formatDate(t.date)} · {categoryLabel(t.category)} · {t.account}
                {t.pending ? " · Pendente" : ""}
              </p>
            </div>
            <Money value={t.amount} signed className={t.amount < 0 ? "text-income font-medium" : ""} />
          </li>
        ))}
      </ul>
      <p className="border-t bg-muted/50 px-3 py-1.5 text-[11px] text-muted-foreground">− saída · + entrada</p>
    </div>
  );
}

function CategoriesBlock({ summary: s }: { summary: Extract<Block, { type: "categories" }>["summary"] }) {
  const max = Math.max(...s.rows.map((r) => r.total), 1);
  return (
    <div className="rounded-xl border bg-card p-3">
      <p className="mb-3 font-medium">Saídas por categoria</p>
      <ul className="space-y-3">
        {s.rows.map((r) => (
          <li key={r.category}>
            <div className="flex flex-col gap-0.5 text-sm sm:flex-row sm:justify-between sm:gap-2">
              <span className="min-w-0">
                <span className="font-medium">{r.label}</span>{" "}
                <span className="text-xs text-muted-foreground">· {r.count} registros</span>
                {r.note && <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{r.note}</span>}
              </span>
              <Money value={r.total} />
            </div>
            <div className="mt-1 h-2 rounded-full bg-muted">
              <div
                className={cn("h-2 rounded-full", r.note ? "bg-muted-foreground/40" : "bg-primary")}
                style={{ width: `${Math.max((r.total / max) * 100, 1.5)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <dl className="mt-4 divide-y border-t text-sm">
        <Row name="Total de saídas"><Money value={s.all} className="font-semibold" stack /></Row>
        <Row name="Transferências de saída (não é consumo)"><Money value={s.transfers} stack /></Row>
        <Row name="Pagamento de empréstimos/dívidas"><Money value={s.loans} stack /></Row>
        <Row name="Subtotal de consumo"><Money value={s.consumption} className="font-semibold text-primary" stack /></Row>
      </dl>
    </div>
  );
}

export function BlockView({ block, onAsk }: { block: Block; onAsk: (q: string) => void }) {
  switch (block.type) {
    case "accounts":
      return <AccountsBlock accounts={block.accounts} />;
    case "balances":
      return <BalancesBlock groups={block.groups} />;
    case "transactions":
      return <TransactionsBlock rows={block.rows} />;
    case "categories":
      return <CategoriesBlock summary={block.summary} />;
    case "stats":
      return (
        <div className="grid gap-2 sm:grid-cols-3">
          {block.items.map((i) => (
            <div key={i.label} className="rounded-xl border bg-card p-3">
              <p className="text-xs text-muted-foreground">{i.label}</p>
              <p className="mt-0.5 text-lg font-semibold"><Money value={i.value} stack /></p>
              {i.hint && <p className="text-[11px] text-muted-foreground">{i.hint}</p>}
            </div>
          ))}
        </div>
      );
    case "suggestions":
      return <Suggestions items={block.items} onAsk={onAsk} />;
  }
}

export function Suggestions({ items, onAsk }: { items: string[]; onAsk: (q: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onAsk(s)}
          className="rounded-full border border-primary/30 bg-background px-3 py-1.5 text-sm text-primary transition-colors hover:bg-primary/10"
        >
          {s}
        </button>
      ))}
    </div>
  );
}

export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
        p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>,
      )}
    </>
  );
}
