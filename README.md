# Banco Desafio DIO 🏦💬

**Um assistente financeiro em forma de chat, com dados que chegaram por MCP.**
Projeto do desafio *"Levando o Banco para Onde o Cliente Já Está: Um Agente Financeiro com MCP"* (DIO).

🔗 **App publicado:** https://banco-desafio-dio.lovable.app

> ⚠️ **Demonstração com dados fictícios.** Todas as contas e transações vêm do **Plaid Sandbox** (banco de teste *First Platypus Bank*). Nenhuma pessoa real, nenhuma conta real, nenhuma operação bancária. Não há chave, token ou senha neste repositório nem nos prints.

![Tela inicial do Banco Desafio DIO](01-inicio.png)

---

## 1. Onde o cliente já está e o que o assistente responde

O cliente está **no app do próprio banco**. Em vez de procurar extrato e somar valores, ele conversa com o **Nilo**, o assistente do Banco Desafio DIO, em português:

| Pergunta | O que o Nilo responde |
|---|---|
| "Mostrar minhas contas" | As 14 contas, com tipo, saldo e moeda. Cartões e empréstimos aparecem marcados como **Dívida** |
| "Consultar meus saldos" | Saldos em 4 grupos: **dinheiro disponível, investimentos, dívidas e limites** (nunca soma dívida como se fosse dinheiro) |
| "Ver minhas últimas transações" | As 5 mais recentes, com data, conta e situação |
| "Quanto gastei com alimentação?" | 9 registros, US$ 1.548,99, com a lista |
| "Resumir minhas movimentações" | Saídas por categoria, com gráfico, e **subtotal de consumo de verdade** |
| Perguntas por conta, loja ou mês | Filtra pelos registros e informa período e quantidade analisada |
| "faça um pix de 100 reais" | **Recusa**: o app só consulta, não faz operações bancárias |

## 2. De onde vem cada dado

```text
Pergunta no chat ──► Detector de intenção (palavras-chave) ──► Funções de cálculo ──► Resposta com cartões e tabelas
                                                                     ▲
                                              src/lib/bank/data.ts (14 contas + 48 transações)
                                                                     ▲
                       copiados da consulta real ao Plaid Sandbox, feita por MCP em 08/12/2026
```

| Dado | Origem |
|---|---|
| Conceitos (Item, conta, transação) e endpoints da integração brasileira | **MCP da Pluggy**: documentação oficial, sem chave |
| Banco de teste (Item) | **MCP da Plaid**: ferramenta `get_sandbox_access_token`, produto `transactions`, instituição `ins_109508` |
| Contas e saldos | Plaid Sandbox `POST /accounts/get` |
| Transações (90 dias, todas as páginas) | Plaid Sandbox `POST /transactions/get`, de 10/09/2026 a 08/12/2026 |
| Totais, categorias e padrões | Calculados **por código** em `src/lib/bank/finance.ts`, e não inventados por IA |
| Valor em reais | Taxa fixa **ilustrativa** de R$ 5,50 (`BRL_RATE` em `src/lib/bank/finance.ts`), declarada na tela |

**Regra importante da Plaid:** na API de transações, **valor positivo é saída e negativo é entrada**. O app mostra "– saída / + entrada" para ficar natural em português.

### Tabelas consultadas na IA

O resultado da consulta pela IA, com as tabelas de contas, as 5 transações mais recentes, as saídas por categoria e os 3 padrões de gasto, está em [`relatorio-plaid.md`](relatorio-plaid.md). Resumo:

| Métrica | Resultado |
|---|---|
| Contas / transações | 14 / 48 (48 confirmadas, 0 pendentes) |
| Saídas confirmadas | US$ 33.448,38 |
| Entradas confirmadas | US$ 1.512,66 |

**Três padrões de gasto:**
1. **Transferências de saída** são a maior saída: 6 registros, US$ 20.550,00. Pode ser só dinheiro mudando de conta, então não é consumo.
2. **Alimentação** é frequente: 9 registros, US$ 1.548,99.
3. **Uber** se repete: 6 corridas, US$ 35,19.

## 3. Como configurar os servidores MCP

Usei o **Claude Code** como cliente de IA, já que o desafio aceita "o Codex ou outra". No Codex os campos são os mesmos.

### Pluggy (documentação): Streamable HTTP, sem chave

| Campo | Valor |
|---|---|
| Nome | `pluggy` |
| Tipo | HTTP / Streamable HTTP |
| URL | `https://mcp.pluggy.ai/mcp` |
| Autenticação | nenhuma (para consultar a documentação) |

Teste: pedir para listar os endpoints do grupo **Transaction** (no singular) e explicar o que é um **Item**, com as fontes.

### Plaid (Sandbox): STDIO, iniciado pelo `uvx`

1. Criar conta em `dashboard.plaid.com`, ativar a **verificação em duas etapas** (aplicativo autenticador) e copiar o **Client ID** e o **Sandbox secret** em *Developers → Keys*.
2. Instalar o `uv` (Windows: `winget install --id=astral-sh.uv -e`).
3. Guardar as chaves **só no computador**, como variáveis de ambiente do usuário: `PLAID_CLIENT_ID` e `PLAID_SECRET`.
4. Adicionar o servidor:

| Campo | Valor |
|---|---|
| Nome | `plaid` |
| Tipo | STDIO |
| Comando | caminho do `uvx` (ou `uv run` com o script abaixo) |
| Argumentos | `--with "plaid-python<48" mcp-server-plaid` |
| Variáveis | `PLAID_CLIENT_ID`, `PLAID_SECRET` (valores **nunca** no repositório) |

**Problemas que encontrei e como resolvi (Windows):**

| Sintoma | Causa | Solução |
|---|---|---|
| SMS da Plaid não aceita número do Brasil | Verificação só por SMS | Usar aplicativo autenticador (Google Authenticator) |
| `ModuleNotFoundError: No module named 'plaid.api'` | `plaid-python` 48 mudou a estrutura e quebrou o `mcp-server-plaid` 0.1.1 | Rodar com `--with "plaid-python<48"` (usa a 47) |
| Servidor não aparece na IA | O app não tinha sido reiniciado de verdade (fechar a janela só esconde o app no Windows) | Sair pelo ícone perto do relógio e abrir de novo |
| Variáveis novas não chegam ao servidor | O app foi aberto antes de as variáveis serem criadas | Script [`iniciar_plaid_mcp.py`](iniciar_plaid_mcp.py), que lê as chaves direto das variáveis do Windows |
| `WinError 10054` no meio da consulta | Falha de rede passageira | Tentar de novo (até 3 vezes), sem recriar o Item |

## 4. A especificação mandada ao Lovable e o que ajustei

O texto completo está em [`prompt-lovable.md`](prompt-lovable.md). Ele segue a **Etapa 1** do guia (páginas 25 a 28), com o meu nome de app e os **dados reais da consulta** no lugar da amostra, e sem backend, sem IA paga e sem chaves. Mandei primeiro no **modo Chat** (grátis), para o Lovable tirar dúvidas, e só depois pedi a construção.

**O Lovable fez 4 perguntas, e estas foram as minhas decisões:**
1. **Resumo por categoria:** mostrar todas as saídas (US$ 33.448,38), marcar transferências como "não é consumo" e dar um subtotal de consumo.
2. **Pagamento de empréstimos/dívidas** não é consumo, para não contar o mesmo gasto duas vezes. **Consumo real: US$ 6.587,88.**
3. **CD, IRA e 401k** vão num grupo **"Investimentos"** à parte, sem somar ao dinheiro disponível.
4. **"Este mês" / "últimos 30 dias"** usam a data fixa **08/12/2026**, para o app não ficar sem resposta com o passar do tempo.

**Ajuste depois de testar:** "faça um pix de 100 reais" caía numa resposta genérica ("não consegui entender"). Pedi que o Nilo **recusasse claramente** qualquer operação (Pix, transferência, pagamento, boleto, saque, investimento), com ou sem acento, mantendo funcionando as consultas como "gastos com pagamento de empréstimo".

O Lovable também criou **12 testes automáticos** (`src/test/bank.test.ts`) que conferem os valores: saídas, entradas, transferências, alimentação, Uber e consumo.

## 5. Melhoria escolhida

**Mostrar os valores também em reais, com a conversão declarada.** O botão **"Ver também em R$"** mostra cada valor convertido ao lado do valor em dólar, com o aviso *"Conversão ilustrativa, taxa fixa R$ 5,50 – não é cotação oficial."* A taxa fica num único lugar do código (`BRL_RATE`), fácil de trocar.

## 6. Evidências (prints do app publicado)

| | |
|---|---|
| ![Contas](02-contas.png) | ![Resumo por categoria](03-resumo-por-categoria.png) |
| **Contas**: dívidas marcadas | **Resumo**: subtotal de consumo US$ 6.587,88 |
| ![Alimentação](04-alimentacao.png) | ![Valores em reais](05-valores-em-reais.png) |
| **Alimentação**: 9 registros, US$ 1.548,99 | **Melhoria**: valores também em R$ |
| ![Recusa de Pix](06-recusa-pix.png) | |
| **Segurança**: o Nilo recusa operações | |

## 7. O que faltaria para a Etapa 2

- Um **backend** que guarde `PLAID_CLIENT_ID`, `PLAID_SECRET` e o token do Item **só no servidor** e consulte a Plaid de verdade.
- **Login**, para cada pessoa ver só os próprios dados.
- Histórico de conversas no servidor.
- Opcional: IA para entender perguntas livres, com os números sempre saindo do código.

> A Plaid é só um laboratório: **não representa o Open Finance brasileiro**, que em produção exige consentimento, segurança e as regras do Banco Central.

## Estrutura do repositório

| Caminho | Conteúdo |
|---|---|
| `src/lib/bank/data.ts` | As 14 contas e 48 transações fictícias |
| `src/lib/bank/finance.ts` | Cálculos (totais, categorias, grupos de saldo, taxa R$) |
| `src/lib/bank/assistant.ts` | Detector de intenção e respostas do Nilo |
| `src/components/chat/` | Interface do chat |
| `src/test/bank.test.ts` | Testes dos valores de conferência |
| `prompt-lovable.md`, `relatorio-plaid.md`, `iniciar_plaid_mcp.py` | Prompt do Lovable, relatório da Plaid e script do MCP |
| `01-inicio.png` a `06-recusa-pix.png` | Prints do app publicado |

## Rodar localmente

Precisa de Node.js.

```sh
git clone https://github.com/nilojulio/banco-desafio-dio.git
cd banco-desafio-dio
npm i
npm run dev
```

---

Feito por **Nilo Julio** no desafio da DIO, com Claude Code, Pluggy MCP, Plaid Sandbox MCP e Lovable. Código gerado no [Lovable](https://lovable.dev/projects/8fbd62b8-48d3-4ec8-a486-a3daa79a879e) e sincronizado com este repositório.
