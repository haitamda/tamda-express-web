import { Currency, Lang } from "./i18n";
import { demoOffer, formatPrice, img, Offer, Product } from "./catalog";

export type CardData = {
  id: number; slug: string; name: string; img: string; stickers: string[];
  /** only when logged in */
  offer?: Offer;
  price?: string; listPriceFmt?: string; tierPriceFmt?: string; priceNum?: number;
};

export function toCards(ps: Product[], s: { lang: Lang; currency: Currency; user: string | null }): CardData[] {
  return ps.map((p) => {
    const c: CardData = { id: p.id, slug: p.slug, name: p.name, img: img(p.image, 200), stickers: p.stickers };
    if (s.user) {
      const o = demoOffer(p);
      c.offer = o;
      c.priceNum = o.price;
      c.price = formatPrice(o.price, s.currency, s.lang);
      c.listPriceFmt = formatPrice(o.listPrice, s.currency, s.lang);
      c.tierPriceFmt = formatPrice(o.tierPrice, s.currency, s.lang);
    }
    return c;
  });
}
