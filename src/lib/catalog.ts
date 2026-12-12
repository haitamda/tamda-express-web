import menuData from "@/data/menu.json";
import productsData from "@/data/products.json";
import catPages from "@/data/categoryPages.json";
import detailsData from "@/data/productDetails.json";
import brandsData from "@/data/brands.json";
import type { Lang } from "./i18n";

export type L10n = Record<Lang, string>;
export type MenuNode = { slug: string; name: L10n; children?: MenuNode[] };
export type Product = { id: number; slug: string; name: string; image: string | null; stickers: string[] };
type CatPage = { title: string; products: number[]; loadMore: string; subs: { slug: string; name: string }[] };
type Detail = {
  breadcrumbs: { slug: string; name: string }[];
  features: { label: string; value: string; brand: string | null }[];
  image: string | null;
  description: string;
  related: number[];
};

export const menu = menuData as MenuNode[];
export const products = productsData as Product[];
const byId = new Map(products.map((p) => [p.id, p]));
const bySlug = new Map(products.map((p) => [p.slug, p]));
const pages = catPages as Record<string, CatPage>;
const details = detailsData as Record<string, Detail>;
export const brands = brandsData as { slug: string; name: string; img: string | null }[];

/** Special listing pages from the top quick menu, not in the category tree */
export const SPECIAL: Record<string, L10n> = {
  letak: { vi: "Leták", en: "Leták", cs: "Leták" },
  new: { vi: "Hàng mới về", en: "New Arrival", cs: "Novinky" },
};

const parentOf = new Map<string, MenuNode | null>();
const nodeOf = new Map<string, MenuNode>();
(function index(nodes: MenuNode[], parent: MenuNode | null) {
  for (const n of nodes) {
    if (!nodeOf.has(n.slug)) {
      nodeOf.set(n.slug, n);
      parentOf.set(n.slug, parent);
    }
    if (n.children) index(n.children, n);
  }
})(menu, null);

export function findCategory(slug: string) {
  return nodeOf.get(slug) ?? null;
}
export function categoryPath(slug: string): MenuNode[] {
  const out: MenuNode[] = [];
  let n: MenuNode | null | undefined = nodeOf.get(slug);
  while (n) {
    out.unshift(n);
    n = parentOf.get(n.slug);
  }
  return out;
}

function collect(n: MenuNode, acc: Set<number>) {
  pages[n.slug]?.products.forEach((id) => acc.add(id));
  n.children?.forEach((c) => collect(c, acc));
}

/** Product ids for a category (own crawled list, else descendants, else parent) */
export function categoryProductIds(slug: string): number[] {
  const n = nodeOf.get(slug);
  if (!n) return pages[slug]?.products ?? [];
  const acc = new Set<number>();
  collect(n, acc);
  if (acc.size) return [...acc];
  const p = parentOf.get(slug);
  return p ? categoryProductIds(p.slug) : [];
}
export function specialProductIds(slug: string) {
  return pages[slug]?.products ?? [];
}

export const getProduct = (id: number) => byId.get(id);
export const getProductBySlug = (slug: string) => bySlug.get(slug);
export const idsToProducts = (ids: number[]) => ids.map((i) => byId.get(i)).filter(Boolean) as Product[];

export function productDetail(p: Product) {
  const d = details[p.slug];
  // find a category that lists this product
  let cat: string | null = null;
  for (const [slug, pg] of Object.entries(pages)) {
    if (nodeOf.has(slug) && pg.products.includes(p.id)) {
      if (!cat || categoryPath(slug).length > categoryPath(cat).length) cat = slug;
    }
  }
  const related = d?.related?.length
    ? d.related
    : (cat ? categoryProductIds(cat) : []).filter((i) => i !== p.id).slice(0, 10);
  return {
    categorySlug: d?.breadcrumbs?.filter((b) => b.slug && b.slug !== "#").pop()?.slug ?? cat,
    features: d?.features ?? [],
    description: d?.description ?? "",
    related,
  };
}

export function img(url: string | null, size: number) {
  if (!url) return "/img/no-image.svg";
  return url.replace("{s}/{s}", `${size}/${size}`);
}

export function search(q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return products.filter((p) => p.name.toLowerCase().includes(s));
}

export function brandProducts(name: string) {
  const n = name.toLowerCase();
  return products.filter((p) => p.name.toLowerCase().startsWith(n) || p.name.toLowerCase().includes(" " + n + " "));
}

/* ---------- Demo pricing (placeholder until the real price list is wired in step 3) ---------- */
export { formatPrice, EUR_RATE } from "./money";
/* ---------- DEMO offer data (placeholder until the real ERP / price list is connected) ---------- */
const r2 = (n: number) => Math.round(n * 100) / 100;
export function demoListPrice(p: Product) {
  return r2(19 + ((p.id * 7919) % 480) + (p.id % 10) * 0.9);
}
let freshIds: Set<number> | null = null;
export type Offer = {
  listPrice: number; price: number; discount: number; tierQty: number; tierPrice: number;
  stock: number; caseQty: number; minQty: number; hsd: string; ean: string; group: "TDE Dry" | "TDE Fresh"; weight: number;
};
export function demoOffer(p: Product): Offer {
  const listPrice = demoListPrice(p);
  const discount = p.stickers.includes("letak") ? 3 + (p.id % 3) : p.id % 7 === 0 ? 1 + (p.id % 4) : 0;
  const price = r2(listPrice * (1 - discount / 100));
  const caseQty = [6, 8, 10, 12, 20, 24][p.id % 6];
  const d = details[p.slug];
  const feat = (k: string) => d?.features.find((f) => f.label === k)?.value;
  const y = 2027 + (p.id % 3), m = 1 + (p.id % 12), dd = 1 + (p.id % 28);
  if (!freshIds) freshIds = new Set(categoryProductIds("hang-mat-and-dong-lanh"));
  return {
    listPrice, price, discount, caseQty,
    tierQty: caseQty,
    tierPrice: r2(price * 0.97),
    stock: p.id % 5 === 0 ? 2 + (p.id % 9) : 100 + (p.id % 400),
    minQty: 1,
    hsd: feat("HSD") ?? `${String(dd).padStart(2, "0")}.${String(m).padStart(2, "0")}.${y}`,
    ean: feat("EAN") ?? String(8590000000000 + ((p.id * 104729) % 9999999)),
    group: freshIds.has(p.id) ? "TDE Fresh" : "TDE Dry",
    weight: r2(0.1 + (p.id % 30) / 10),
  };
}
export const demoPrice = (p: Product) => demoOffer(p).price;
