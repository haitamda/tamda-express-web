import { brandProducts, brands, categoryProductIds, demoPrice, getProduct, idsToProducts, search, specialProductIds } from "./catalog";
import { toCards } from "./cards";
import type { getSession } from "./session";

export type Source = { kind: "cat" | "special" | "brand" | "search"; key: string };
export type Query = { sort: string; disc: boolean; isNew: boolean };
export const PAGE = 60;

export function sourceIds(src: Source): number[] {
  switch (src.kind) {
    case "cat": return categoryProductIds(src.key);
    case "special": return specialProductIds(src.key);
    case "brand": {
      const b = brands.find((x) => x.slug === src.key);
      return b ? brandProducts(b.name).map((p) => p.id) : [];
    }
    case "search": return search(src.key).map((p) => p.id);
  }
}

export function query(ids: number[], q: Query): number[] {
  let ps = idsToProducts(ids).filter(
    (p) => (!q.disc || p.stickers.includes("letak") || p.stickers.includes("disc")) && (!q.isNew || p.stickers.includes("new")),
  );
  const by = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "cs");
  if (q.sort === "product-asc") ps = ps.sort(by);
  else if (q.sort === "product-desc") ps = ps.sort((a, b) => by(b, a));
  else if (q.sort === "timestamp-desc") ps = ps.sort((a, b) => b.id - a.id);
  else if (q.sort === "price-asc") ps = ps.sort((a, b) => demoPrice(a) - demoPrice(b));
  else if (q.sort === "price-desc") ps = ps.sort((a, b) => demoPrice(b) - demoPrice(a));
  return ps.map((p) => p.id);
}

export function page(src: Source, q: Query, offset: number, s: Awaited<ReturnType<typeof getSession>>) {
  const ids = query(sourceIds(src), q);
  const slice = ids.slice(offset, offset + PAGE).map((i) => getProduct(i)!);
  return { items: toCards(slice, s), total: ids.length };
}
