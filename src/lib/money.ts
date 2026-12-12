import type { Currency, Lang } from "./i18n";
export const EUR_RATE = 25; // CZK per EUR, placeholder until real price lists (step 3)
/** The live site formats every language the same way: 2,000.00 Kč / 12.50 € */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function formatPrice(czk: number, cur: Currency, _lang?: Lang) {
  const v = cur === "EUR" ? czk / EUR_RATE : czk;
  const s = v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return cur === "EUR" ? `${s} €` : `${s} Kč`;
}
