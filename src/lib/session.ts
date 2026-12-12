import { cookies } from "next/headers";
import { CURRENCIES, Currency, DEFAULT_CURRENCY, DEFAULT_LANG, Lang, LANGS } from "./i18n";

export async function getSession() {
  const c = await cookies();
  const l = c.get("sl")?.value as Lang | undefined;
  const cur = c.get("currency")?.value as Currency | undefined;
  const user = c.get("tde_demo_user")?.value;
  return {
    lang: l && LANGS.includes(l) ? l : DEFAULT_LANG,
    currency: cur && CURRENCIES.includes(cur) ? cur : DEFAULT_CURRENCY,
    user: user ? decodeURIComponent(user) : null,
  };
}
