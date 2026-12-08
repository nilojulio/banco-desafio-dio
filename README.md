# Banco Desafio DIO

Leia a especificação anexada (Banco Desafio DIO – especificação para o Lovable, Etapa 1). Siga só a Etapa 1, sem backend e sem IA paga.

Construa a Etapa 1 sem backend nem IA paga, começando pelo fluxo de perguntas e respostas no navegador com os dados fictícios.

Decisões sobre pontos que a especificação deixava em aberto:
- Consumo: o resumo por categoria mostra tudo (todas as saídas, US$ 33.448,38), com as transferências marcadas como "não é consumo", mais um subtotal só de consumo.
- Empréstimos: Pagamento de empréstimos/dívidas (LOAN_PAYMENTS) não conta como consumo e fica separado. Assim, o consumo real dá US$ 6.587,88.
- Investimentos: CD, IRA e 401k ficam num grupo "Investimentos" à parte, com os saldos mostrados sem somar ao dinheiro disponível.
- Período: perguntas como "este mês" ou "últimos 30 dias" usam 08/12/2026 como data de referência fixa (igual à faixa de demonstração), não a data de hoje do navegador.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://banco-desafio-dio.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8fbd62b8-48d3-4ec8-a486-a3daa79a879e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
