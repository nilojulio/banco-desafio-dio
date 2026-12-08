# Relatório – banco fictício da Plaid (Sandbox)

> **Dados fictícios** do Plaid Sandbox (instituição `ins_109508`, First Platypus Bank). Período: 10/09/2026 a 08/12/2026. Endpoints: `/item/get`, `/accounts/get`, `/transactions/get`. Nenhuma chave ou token neste arquivo.

## 1. Contas (14)

| Conta | Tipo | Natureza | Saldo atual | Disponível | Moeda |
|---|---|---|---|---|---|
| Plaid Checking | Corrente | Dinheiro | US$ 110,00 | US$ 100,00 | USD |
| Plaid Saving | Poupança | Dinheiro | US$ 210,00 | US$ 200,00 | USD |
| Plaid CD | Depósito a prazo | Dinheiro | US$ 1.000,00 | Não informado | USD |
| Plaid Credit Card | Cartão de crédito | Dívida | US$ 410,00 | Não informado | USD |
| Plaid Money Market | Mercado monetário | Dinheiro | US$ 43.200,00 | US$ 43.200,00 | USD |
| Plaid IRA | Aposentadoria IRA | Investimento | US$ 320,76 | Não informado | USD |
| Plaid 401k | Aposentadoria 401k | Investimento | US$ 23.631,98 | Não informado | USD |
| Plaid Student Loan | Crédito estudantil | Dívida | US$ 65.262,00 | Não informado | USD |
| Plaid Mortgage | Crédito imobiliário | Dívida | US$ 56.302,06 | Não informado | USD |
| Plaid HSA | Conta de saúde | Dinheiro | US$ 6.009,00 | US$ 6.009,00 | USD |
| Plaid Cash Management | Gestão de caixa | Dinheiro | US$ 12.060,00 | US$ 12.060,00 | USD |
| Plaid Auto Loan | Crédito de veículo | Dívida | US$ 23.211,33 | Não informado | USD |
| Plaid Home Equity Line of Credit | Crédito com garantia | Dívida | US$ 13.500,50 | US$ 47.647,50 | USD |
| Plaid Business Credit Card | Cartão de crédito | Dívida | US$ 5.020,00 | US$ 4.980,00 (limite) | USD |

Em cartões e empréstimos, o **saldo atual é dívida** e o disponível é **limite**, não dinheiro. Por isso as linhas não devem ser somadas como patrimônio.

## 2. Transações (48 de 48 informadas pela API)

| Métrica | Resultado |
|---|---|
| Confirmadas / pendentes | 48 / 0 |
| Saídas confirmadas | US$ 33.448,38 |
| Entradas confirmadas | US$ 1.512,66 |

**As 5 mais recentes**

| Data | Descrição | Conta | Valor | Situação |
|---|---|---|---|---|
| 08/12/2026 | Touchstone Climbing | Plaid Credit Card | US$ 78,50 | Confirmada |
| 08/12/2026 | United Airlines | Plaid Checking | -US$ 500,00 | Confirmada |
| 07/12/2026 | McDonald's | Plaid Checking | US$ 12,00 | Confirmada |
| 07/12/2026 | Starbucks | Plaid Checking | US$ 4,33 | Confirmada |
| 06/12/2026 | SparkFun | Plaid Checking | US$ 89,40 | Confirmada |

Na Plaid, **valor positivo é saída** e **valor negativo é entrada**.

## 3. Saídas por categoria

| Categoria | Registros | Saídas |
|---|---|---|
| Transferências de saída | 6 | US$ 20.550,00 |
| Pagamento de empréstimos/dívidas | 6 | US$ 6.310,50 |
| Alimentação e bebidas | 9 | US$ 1.548,99 |
| Transporte | 9 | US$ 1.535,19 |
| Viagens | 3 | US$ 1.500,00 |
| Aluguel e contas | 3 | US$ 1.500,00 |
| Mercadorias em geral | 3 | US$ 268,20 |
| Cuidados pessoais | 3 | US$ 235,50 |

## 4. Três padrões de gasto

1. **Transferências de saída concentram a maior saída**: 6 registros somam US$ 20.550,00. Transferência pode ser só dinheiro mudando de conta, então não deve ser chamada de consumo.
2. **Alimentação aparece com frequência**: 9 registros somam US$ 1.548,99 no período.
3. **Uber se repete**: 6 compras somam US$ 35,19. Mostra repetição nos dados de teste, sem provar assinatura ou hábito real.

*Todos os valores são fictícios e em dólar (US$), como vieram da API. Não representam ninguém.*
