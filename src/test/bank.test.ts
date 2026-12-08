import { describe, expect, it } from "vitest";
import { filterTransactions, spendingSummary, totals, balanceGroups } from "@/lib/bank/finance";
import { answer, detectPeriod, normalize } from "@/lib/bank/assistant";
import { formatUSD, formatBRL } from "@/lib/bank/format";

const all = filterTransactions();

describe("valores de conferência", () => {
  it("saídas e entradas confirmadas", () => {
    expect(totals(all).outflow).toBe(33448.38);
    expect(totals(all).inflow).toBe(1512.66);
  });
  it("maior categoria é transferências de saída", () => {
    const top = spendingSummary(all).rows[0]!;
    expect(top.category).toBe("TRANSFER_OUT");
    expect(top.count).toBe(6);
    expect(top.total).toBe(20550);
  });
  it("alimentação e Uber", () => {
    const food = filterTransactions({ category: "FOOD_AND_DRINK" });
    expect(food.length).toBe(9);
    expect(totals(food).outflow).toBe(1548.99);
    const uber = filterTransactions({ merchant: "uber" });
    expect(uber.length).toBe(6);
    expect(totals(uber).outflow).toBe(35.19);
  });
  it("resumo mostra tudo e consumo real exclui transferências e empréstimos", () => {
    const s = spendingSummary(all);
    expect(s.all).toBe(33448.38);
    expect(s.consumption).toBe(6587.88);
  });
});

describe("saldos", () => {
  it("investimentos ficam fora do dinheiro disponível", () => {
    const g = balanceGroups();
    expect(g.investments.map((a) => a.name).sort()).toEqual(["Plaid 401k", "Plaid CD", "Plaid IRA"]);
    expect(g.cashAvailable).toBe(61569);
  });
});

describe("período usa 08/12/2026 como referência", () => {
  it("este mês", () => {
    expect(detectPeriod(normalize("este mês"))).toMatchObject({ start: "2026-12-01", end: "2026-12-08" });
  });
  it("últimos 30 dias", () => {
    expect(detectPeriod(normalize("últimos 30 dias"))).toMatchObject({ start: "2026-11-09", end: "2026-12-08" });
  });
});

describe("respostas", () => {
  it("pergunta sem suporte não traz números", () => {
    const r = answer("qual a previsão do tempo?");
    expect(r.text).not.toMatch(/US\$/);
  });
  it("operações de escrita são recusadas", () => {
    expect(answer("quero transferir 100 dólares").text).toMatch(/não faço operações bancárias/);
  });
  it("pedido de Pix sem acento e fora do início é recusado com sugestões", () => {
    const r = answer("faça um pix de 100 reais");
    expect(r.text).toBe(
      "Eu não faço operações bancárias como Pix, transferências ou pagamentos. Este é um app de demonstração só para consultar contas, saldos e gastos fictícios.",
    );
    expect(r.blocks.some((b) => b.type === "suggestions")).toBe(true);
  });
  it("consulta sobre pagamento de empréstimo não é tratada como operação", () => {
    const r = answer("gastos com pagamento de empréstimo");
    expect(r.text).not.toMatch(/não faço operações bancárias/);
    expect(r.blocks.some((b) => b.type === "transactions")).toBe(true);
  });
  it("formato de moeda", () => {
    expect(formatUSD(1234.56)).toBe("US$ 1.234,56");
    expect(formatBRL(1)).toBe("R$ 5,50");
  });
});
