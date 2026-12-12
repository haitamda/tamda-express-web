import { brandProducts, brands, categoryProductIds, demoPrice, getProduct, idsToProducts, Product, search, specialProductIds } from "./catalog";
import { toCards } from "./cards";
import type { getSession } from "./session";

export type Source = { kind: "cat" | "special" | "brand" | "search"; key: string };
export type Query = { sort: string; disc?: boolean; isNew?: boolean; letak?: boolean; wish?: number[]; bought?: boolean; brand?: string; volume?: string };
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

/** Approximate facets from product names until real product attributes are migrated */
export const brandOf = (p: Product) => p.name.split(" ")[0];
export function volumeOf(p: Product) {
  const m = p.name.match(/(\d+(?:[.,]\d+)?)\s?(ml|l|g|kg)\b/i);
  return m ? `${m[1].replace(".", ",")}${m[2].toLowerCase()}` : null;
}
function top(values: (string | null)[], n: number) {
  const c = new Map<string, number>();
  values.forEach((v) => v && c.set(v, (c.get(v) ?? 0) + 1));
  return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k).sort((a, b) => a.localeCompare(b, "cs"));
}

export function query(ids: number[], q: Query): number[] {
  const wish = q.wish ? new Set(q.wish) : null;
  let ps = idsToProducts(ids).filter(
    (p) =>
      (!q.disc || p.stickers.includes("letak") || p.id % 7 === 0) &&
      (!q.letak || p.stickers.includes("letak")) &&
      (!q.isNew || p.stickers.includes("new")) &&
      (!wish || wish.has(p.id)) &&
      !q.bought && // demo account has no purchase history yet
      (!q.brand || brandOf(p) === q.brand) &&
      (!q.volume || volumeOf(p) === q.volume),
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
  const all = sourceIds(src);
  const ids = query(all, q);
  const slice = ids.slice(offset, offset + PAGE).map((i) => getProduct(i)!);
  const res = { items: toCards(slice, s), total: ids.length, facets: { brands: [] as string[], volumes: [] as string[] } };
  if (offset === 0 && s.user) {
    const ps = idsToProducts(all);
    res.facets = { brands: top(ps.map(brandOf), 40), volumes: top(ps.map(volumeOf), 40) };
  }
  return res;
}
