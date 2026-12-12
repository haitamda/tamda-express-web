"use client";
import { useEffect, useRef, useState } from "react";
import type { CardData } from "@/lib/cards";
import type { Source } from "@/lib/listing";
import ProductCard, { CardLabels } from "./ProductCard";
import { useStore } from "./Store";
import { IcFilter } from "./icons";

type Sort = { key: string; label: string };
export type GridLabels = CardLabels & {
  sortBy: string; sortTitle: string; filter: string; fDiscount: string; fNew: string; fStock: string; noItems: string; loadMore: string;
  fLetak: string; fWish: string; fBought: string; fBrand: string; fVolume: string;
};
const PAGE = 60;
type Filters = { disc: boolean; isNew: boolean; stock: boolean; letak: boolean; wish: boolean; bought: boolean; brand: string; volume: string };
const NOF: Filters = { disc: false, isNew: false, stock: false, letak: false, wish: false, bought: false, brand: "", volume: "" };

type Props = {
  items: CardData[]; labels: GridLabels; sorts?: Sort[]; toolbar?: boolean; total?: number; source?: Source;
  loggedIn?: boolean; facets?: { brands: string[]; volumes: string[] };
};

export default function ProductGrid({ items: initial, labels, sorts, toolbar = true, total: initialTotal, source, loggedIn, facets }: Props) {
  const { wish } = useStore();
  const [items, setItems] = useState(initial);
  const [total, setTotal] = useState(initialTotal ?? initial.length);
  const [sort, setSort] = useState("product-asc");
  const [f, setF] = useState<Filters>(NOF);
  const [busy, setBusy] = useState(false);
  const [openSort, setOpenSort] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) { setOpenSort(false); setOpenFilter(false); }
    };
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);

  async function load(offset: number, s = sort, ff = f) {
    if (!source) return;
    setBusy(true);
    const qs = new URLSearchParams({ kind: source.kind, key: source.key, sort: s, offset: String(offset) });
    if (ff.disc) qs.set("disc", "1");
    if (ff.isNew) qs.set("new", "1");
    if (ff.letak) qs.set("letak", "1");
    if (ff.bought) qs.set("bought", "1");
    if (ff.wish) qs.set("wish", wish.join(","));
    if (ff.brand) qs.set("brand", ff.brand);
    if (ff.volume) qs.set("volume", ff.volume);
    const res = await fetch(`/api/listing?${qs}`).then((r) => r.json());
    setItems((cur) => (offset === 0 ? res.items : [...cur, ...res.items]));
    setTotal(res.total);
    setBusy(false);
  }
  const change = (nf: Filters) => { setF(nf); load(0, sort, nf); };

  const cur = sorts?.find((s) => s.key === sort);
  const rest = total - items.length;
  const sortBox = sorts && (
    <div className="sort">
      <span>{labels.sortBy}</span>
      <button type="button" onClick={() => { setOpenSort(!openSort); setOpenFilter(false); }}>{cur?.label} ⌵</button>
      {openSort && (
        <div className="dd-box">
          <div className="hd">{labels.sortTitle}</div>
          {sorts.map((s) => (
            <a key={s.key} className={s.key === sort ? "active" : ""} onClick={() => { setSort(s.key); setOpenSort(false); load(0, s.key); }}>{s.label}</a>
          ))}
        </div>
      )}
    </div>
  );
  return (
    <div ref={ref}>
      {toolbar && loggedIn && (
        <div className="filter-bar">
          <select value={f.brand} onChange={(e) => change({ ...f, brand: e.target.value })}>
            <option value="">{labels.fBrand}</option>
            {facets?.brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <select value={f.volume} onChange={(e) => change({ ...f, volume: e.target.value })}>
            <option value="">{labels.fVolume}</option>
            {facets?.volumes.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          {([["disc", labels.fDiscount], ["letak", labels.fLetak], ["isNew", labels.fNew], ["wish", labels.fWish], ["bought", labels.fBought]] as const).map(([k, lab]) => (
            <label key={k} className={f[k] ? "on" : ""}>
              <input type="checkbox" checked={f[k]} onChange={(e) => change({ ...f, [k]: e.target.checked })} /> {lab}
            </label>
          ))}
        </div>
      )}
      {toolbar && sorts && (
        <div className="toolbar">
          {sortBox}
          {!loggedIn && (
            <div className="sort">
              <button type="button" className="filter-btn" style={{ textDecoration: "none" }} onClick={() => { setOpenFilter(!openFilter); setOpenSort(false); }}>
                <IcFilter width={16} height={16} /> {labels.filter}
              </button>
              {openFilter && (
                <div className="dd-box">
                  {([["disc", labels.fDiscount], ["isNew", labels.fNew], ["stock", labels.fStock]] as const).map(([k, lab]) => (
                    <label key={k}>
                      <input type="checkbox" checked={f[k]} onChange={(e) => change({ ...f, [k]: e.target.checked })} /> {lab}
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {items.length === 0 ? (
        <div className="empty-box">{labels.noItems}</div>
      ) : (
        <div className="grid g6" style={{ opacity: busy ? 0.5 : 1 }}>
          {items.map((p) => <ProductCard key={p.id} p={p} labels={labels} />)}
        </div>
      )}
      {source && rest > 0 && (
        <div className="load-more">
          <button className="btn" disabled={busy} onClick={() => load(items.length)}>{labels.loadMore.replace("{n}", String(Math.min(PAGE, rest)))}</button>
        </div>
      )}
    </div>
  );
}
