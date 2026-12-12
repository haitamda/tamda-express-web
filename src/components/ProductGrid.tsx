"use client";
import { useEffect, useRef, useState } from "react";
import type { CardData } from "@/lib/cards";
import type { Source } from "@/lib/listing";
import ProductCard, { CardLabels } from "./ProductCard";
import { IcFilter } from "./icons";

type Sort = { key: string; label: string };
export type GridLabels = CardLabels & {
  sortBy: string; sortTitle: string; filter: string; fDiscount: string; fNew: string; fStock: string; noItems: string; loadMore: string;
};
const PAGE = 60;

type Props = { items: CardData[]; labels: GridLabels; sorts?: Sort[]; toolbar?: boolean; total?: number; source?: Source };

export default function ProductGrid({ items: initial, labels, sorts, toolbar = true, total: initialTotal, source }: Props) {
  const [items, setItems] = useState(initial);
  const [total, setTotal] = useState(initialTotal ?? initial.length);
  const [sort, setSort] = useState("product-asc");
  const [f, setF] = useState({ disc: false, isNew: false, stock: false });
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
    const qs = new URLSearchParams({ kind: source.kind, key: source.key, sort: s, offset: String(offset), disc: ff.disc ? "1" : "", new: ff.isNew ? "1" : "" });
    const res = await fetch(`/api/listing?${qs}`).then((r) => r.json());
    setItems((cur) => (offset === 0 ? res.items : [...cur, ...res.items]));
    setTotal(res.total);
    setBusy(false);
  }

  const cur = sorts?.find((s) => s.key === sort);
  const rest = total - items.length;
  return (
    <>
      {toolbar && sorts && (
        <div className="toolbar" ref={ref}>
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
          <div className="sort">
            <button type="button" className="filter-btn" style={{ textDecoration: "none" }} onClick={() => { setOpenFilter(!openFilter); setOpenSort(false); }}>
              <IcFilter width={16} height={16} /> {labels.filter}
            </button>
            {openFilter && (
              <div className="dd-box">
                {([["disc", labels.fDiscount], ["isNew", labels.fNew], ["stock", labels.fStock]] as const).map(([k, lab]) => (
                  <label key={k}>
                    <input type="checkbox" checked={f[k]} onChange={(e) => { const nf = { ...f, [k]: e.target.checked }; setF(nf); load(0, sort, nf); }} /> {lab}
                  </label>
                ))}
              </div>
            )}
          </div>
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
    </>
  );
}
