import { Currency, Lang } from "./i18n";
import { demoPrice, formatPrice, img, Product } from "./catalog";

export type CardData = { id: number; slug: string; name: string; img: string; stickers: string[]; price?: string; priceNum?: number };

export function toCards(ps: Product[], s: { lang: Lang; currency: Currency; user: string | null }): CardData[] {
  return ps.map((p) => {
    const c: CardData = { id: p.id, slug: p.slug, name: p.name, img: img(p.image, 200), stickers: p.stickers };
    if (s.user) {
      c.priceNum = demoPrice(p);
      c.price = formatPrice(c.priceNum, s.currency, s.lang);
    }
    return c;
  });
}
