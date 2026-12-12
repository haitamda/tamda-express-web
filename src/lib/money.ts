import type { Currency, Lang } from "./i18n";
export const EUR_RATE = 25; // CZK per EUR, placeholder until real price lists (step 3)
export function formatPrice(czk: number, cur: Currency, lang: Lang) {
  const v = cur === "EUR" ? czk / EUR_RATE : czk;
  const loc = lang === "en" ? "en-GB" : lang === "cs" ? "cs-CZ" : "vi-VN";
  const s = v.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return cur === "EUR" ? `€${s}` : `${s} Kč`;
}
