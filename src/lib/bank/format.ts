import { BRL_RATE } from "./finance";

const nf = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatUSD = (n: number) => `US$ ${nf.format(n)}`;
export const formatBRL = (n: number) => `R$ ${nf.format(n * BRL_RATE)}`;
export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};
