# Banco Desafio DIO – especificação para o Lovable (Etapa 1)

Crie uma aplicação web chamada **Banco Desafio DIO**, com um chat para consultar contas, saldos e transações e entender gastos em linguagem simples. É um projeto de estudo do desafio "Levando o Banco para Onde o Cliente Já Está" (DIO), não um produto da DIO nem um banco real. Todos os registros são **fictícios** e vieram do **Plaid Sandbox** (instituição de teste First Platypus Bank, `ins_109508`), consultados por MCP em 08/12/2026.

## Contexto
- A Pluggy foi usada como fonte de documentação (MCP `https://mcp.pluggy.ai/mcp`); a Plaid forneceu os dados de teste (MCP `mcp-server-plaid`).
- Os MCPs rodam no computador do autor e **não** estão ligados ao app. Nesta versão os dados ficam **dentro do app** (arquivo local), copiados da consulta real descrita abaixo.

## Identidade e experiência
- Nome: **Banco Desafio DIO**. Assistente: **Nilo**. Idioma: português do Brasil.
- Visual de banco digital simples e acolhedor: verde profundo, branco e cinza claro; monograma **D**; boa leitura; layout responsivo (desktop e celular).
- O app é focado na conversa, **não** é uma landing page.
- Faixa sempre visível: **"Demonstração · Dados fictícios (Plaid Sandbox) · Referência 08/12/2026"**.
- Rodapé discreto: "Projeto de estudo – desafio DIO. Não é um banco real."

### Saudação inicial
"Olá! Sou o Nilo, do Banco Desafio DIO. O que você quer entender sobre suas finanças?"

Sugestões clicáveis (cada uma envia a pergunta de verdade): Mostrar minhas contas; Consultar meus saldos; Ver minhas últimas transações; Quanto gastei com alimentação?; Resumir minhas movimentações.

### Chat
- Campo de mensagem fixo embaixo, botão Enviar; **Enter envia, Shift+Enter quebra linha**; não enviar mensagem vazia.
- Indicador de "digitando", mensagens de erro compreensíveis, botão **Nova conversa** e **histórico** de conversas (guardado no navegador).
- Respostas podem ter cartões, tabelas e um gráfico simples (barras por categoria), legíveis no celular.

## Como o chat responde (sem IA paga e sem backend)
- **Não usar API de IA, backend, banco de dados nem login nesta versão.** As respostas são montadas no navegador: identificar a intenção da pergunta por palavras-chave (contas, saldo, transações/extrato, categoria como alimentação/transporte/viagem, período/mês, conta específica, resumo) e calcular os resultados com código sobre os dados locais.
- Pergunta sem suporte: explicar a limitação com educação e oferecer as sugestões válidas. **Nunca inventar** números, transações, categorias ou conclusões.

## Funcionalidades
1. Listar contas com tipo e moeda.
2. Mostrar saldo atual e disponível por conta.
3. Separar **dinheiro disponível**, **dívidas** e **limites** (em cartões e empréstimos o saldo atual é dívida; "disponível" é limite, não dinheiro). Não somar tudo como patrimônio.
4. Listar transações por período e por conta.
5. Mostrar as **5 transações mais recentes**.
6. Resumir saídas por categoria (tabela + gráfico de barras).
7. Responder só com base nos dados disponíveis, informando período e quantidade de registros analisados.
8. Nova conversa e histórico.

Não incluir pagamentos, transferências, contratação de crédito nem qualquer operação de escrita.

## Regras dos dados
- Moeda original **USD**, formatada como "US$ 1.234,56".
- **Na Plaid, valor positivo é saída e negativo é entrada.**
- Separar pendentes de confirmadas nos totais (todas abaixo estão confirmadas).
- Não tratar transferência como consumo.
- Campo vazio = "Não informado".
- Traduzir categorias: TRANSFER_OUT = Transferências de saída; TRANSFER_IN = Transferências de entrada; LOAN_PAYMENTS = Pagamento de empréstimos/dívidas; FOOD_AND_DRINK = Alimentação e bebidas; TRANSPORTATION = Transporte; RENT_AND_UTILITIES = Aluguel e contas; TRAVEL = Viagens; GENERAL_MERCHANDISE = Mercadorias em geral; PERSONAL_CARE = Cuidados pessoais.

## Melhoria escolhida: mostrar também em reais
- Um botão "Ver também em R$" mostra o valor convertido ao lado do valor em US$.
- Usar uma **taxa fixa ilustrativa de US$ 1 = R$ 5,50**, declarada na tela: "Conversão ilustrativa, taxa fixa R$ 5,50 – não é cotação oficial." Deixar a taxa num único lugar do código, fácil de trocar.

## Dados locais (usar exatamente estes; não inventar outros)
Período consultado: 10/09/2026 a 08/12/2026. Endpoints de origem: `/accounts/get` e `/transactions/get` do Plaid Sandbox. 14 contas e 48 transações.

Para conferência, o resultado esperado é: saídas confirmadas **US$ 33.448,38**; entradas confirmadas **US$ 1.512,66**; maior categoria de saída = Transferências de saída, **6 registros, US$ 20.550,00**; Alimentação = **9 registros, US$ 1.548,99**; Uber = **6 registros, US$ 35,19**.

```text
CONTAS (nome;tipo;subtipo;saldo_atual;disponivel;limite;moeda)
Plaid Checking;depository;checking;110.00;100.00;;USD
Plaid Saving;depository;savings;210.00;200.00;;USD
Plaid CD;depository;cd;1000.00;;;USD
Plaid Credit Card;credit;credit card;410.00;;2000.00;USD
Plaid Money Market;depository;money market;43200.00;43200.00;;USD
Plaid IRA;investment;ira;320.76;;;USD
Plaid 401k;investment;401k;23631.98;;;USD
Plaid Student Loan;loan;student;65262.00;;;USD
Plaid Mortgage;loan;mortgage;56302.06;;;USD
Plaid HSA;depository;hsa;6009.00;6009.00;;USD
Plaid Cash Management;depository;cash management;12060.00;12060.00;;USD
Plaid Auto Loan;loan;auto;23211.33;;;USD
Plaid Home Equity Line of Credit;loan;home equity;13500.50;47647.50;61148.00;USD
Plaid Business Credit Card;credit;credit card;5020.00;4980.00;10000.00;USD

TRANSACOES (data;descricao;conta;valor;categoria;pendente)
2026-12-08;Touchstone Climbing;Plaid Credit Card;78.50;PERSONAL_CARE;nao
2026-12-08;United Airlines;Plaid Checking;-500.00;TRAVEL;nao
2026-12-07;McDonald's;Plaid Checking;12.00;FOOD_AND_DRINK;nao
2026-12-07;Starbucks;Plaid Checking;4.33;FOOD_AND_DRINK;nao
2026-12-06;SparkFun;Plaid Checking;89.40;GENERAL_MERCHANDISE;nao
2026-12-05;INTRST PYMNT;Plaid Saving;-4.22;TRANSFER_IN;nao
2026-11-25;United Airlines;Plaid Credit Card;500.00;TRAVEL;nao
2026-11-23;Uber 072515 SF**POOL**;Plaid Checking;6.33;TRANSPORTATION;nao
2026-11-20;Tectra Inc;Plaid Credit Card;500.00;RENT_AND_UTILITIES;nao
2026-11-19;AUTOMATIC PAYMENT - THANK;Plaid Credit Card;2078.50;LOAN_PAYMENTS;nao
2026-11-19;KFC;Plaid Credit Card;500.00;FOOD_AND_DRINK;nao
2026-11-19;Madison Bicycle Shop;Plaid Credit Card;500.00;TRANSPORTATION;nao
2026-11-10;CREDIT CARD 3333 PAYMENT *//;Plaid Saving;25.00;LOAN_PAYMENTS;nao
2026-11-10;Uber 063015 SF**POOL**;Plaid Checking;5.40;TRANSPORTATION;nao
2026-11-09;ACH Electronic CreditGUSTO PAY 123456;Plaid Money Market;5850.00;TRANSFER_OUT;nao
2026-11-09;CD DEPOSIT .INITIAL.;Plaid CD;1000.00;TRANSFER_OUT;nao
2026-11-08;Touchstone Climbing;Plaid Credit Card;78.50;PERSONAL_CARE;nao
2026-11-08;United Airlines;Plaid Checking;-500.00;TRAVEL;nao
2026-11-07;McDonald's;Plaid Checking;12.00;FOOD_AND_DRINK;nao
2026-11-07;Starbucks;Plaid Checking;4.33;FOOD_AND_DRINK;nao
2026-11-06;SparkFun;Plaid Checking;89.40;GENERAL_MERCHANDISE;nao
2026-11-05;INTRST PYMNT;Plaid Saving;-4.22;TRANSFER_IN;nao
2026-10-26;United Airlines;Plaid Credit Card;500.00;TRAVEL;nao
2026-10-24;Uber 072515 SF**POOL**;Plaid Checking;6.33;TRANSPORTATION;nao
2026-10-21;Tectra Inc;Plaid Credit Card;500.00;RENT_AND_UTILITIES;nao
2026-10-20;AUTOMATIC PAYMENT - THANK;Plaid Credit Card;2078.50;LOAN_PAYMENTS;nao
2026-10-20;KFC;Plaid Credit Card;500.00;FOOD_AND_DRINK;nao
2026-10-20;Madison Bicycle Shop;Plaid Credit Card;500.00;TRANSPORTATION;nao
2026-10-11;CREDIT CARD 3333 PAYMENT *//;Plaid Saving;25.00;LOAN_PAYMENTS;nao
2026-10-11;Uber 063015 SF**POOL**;Plaid Checking;5.40;TRANSPORTATION;nao
2026-10-10;ACH Electronic CreditGUSTO PAY 123456;Plaid Money Market;5850.00;TRANSFER_OUT;nao
2026-10-10;CD DEPOSIT .INITIAL.;Plaid CD;1000.00;TRANSFER_OUT;nao
2026-10-09;Touchstone Climbing;Plaid Credit Card;78.50;PERSONAL_CARE;nao
2026-10-09;United Airlines;Plaid Checking;-500.00;TRAVEL;nao
2026-10-08;McDonald's;Plaid Checking;12.00;FOOD_AND_DRINK;nao
2026-10-08;Starbucks;Plaid Checking;4.33;FOOD_AND_DRINK;nao
2026-10-07;SparkFun;Plaid Checking;89.40;GENERAL_MERCHANDISE;nao
2026-10-06;INTRST PYMNT;Plaid Saving;-4.22;TRANSFER_IN;nao
2026-09-26;United Airlines;Plaid Credit Card;500.00;TRAVEL;nao
2026-09-24;Uber 072515 SF**POOL**;Plaid Checking;6.33;TRANSPORTATION;nao
2026-09-21;Tectra Inc;Plaid Credit Card;500.00;RENT_AND_UTILITIES;nao
2026-09-20;AUTOMATIC PAYMENT - THANK;Plaid Credit Card;2078.50;LOAN_PAYMENTS;nao
2026-09-20;KFC;Plaid Credit Card;500.00;FOOD_AND_DRINK;nao
2026-09-20;Madison Bicycle Shop;Plaid Credit Card;500.00;TRANSPORTATION;nao
2026-09-11;CREDIT CARD 3333 PAYMENT *//;Plaid Saving;25.00;LOAN_PAYMENTS;nao
2026-09-11;Uber 063015 SF**POOL**;Plaid Checking;5.40;TRANSPORTATION;nao
2026-09-10;ACH Electronic CreditGUSTO PAY 123456;Plaid Money Market;5850.00;TRANSFER_OUT;nao
2026-09-10;CD DEPOSIT .INITIAL.;Plaid CD;1000.00;TRANSFER_OUT;nao
```

## Critérios de aceite
- [ ] Marca Banco Desafio DIO e chat como foco; desktop e celular funcionando.
- [ ] Envio por botão e Enter; sugestões clicáveis; mensagem vazia bloqueada.
- [ ] Contas, saldos e transações claros; dívida, limite e dinheiro separados.
- [ ] Totais iguais aos valores de conferência acima.
- [ ] Pergunta sem resposta tratada sem inventar números.
- [ ] Carregamento, erro e lista vazia previstos.
- [ ] Nova conversa e histórico funcionando.
- [ ] Aviso de dados fictícios sempre visível; o app **não** diz "Conectado" a nenhuma API.
- [ ] Nenhuma chave, token ou senha no código; nenhuma operação bancária.

## Instrução final
Comece por esta Etapa 1 e mantenha os dados numa camada separada (um arquivo de dados + funções de cálculo), para que no futuro dê para trocar por um backend que consulte a Plaid com as chaves só no servidor. Ao entregar, explique em poucas linhas o que já funciona e o que faltaria para essa Etapa 2.
