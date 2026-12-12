"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CardData } from "@/lib/cards";
import { useStore } from "./Store";
import ProductCard, { CardLabels } from "./ProductCard";
import { formatPrice } from "@/lib/money";
import type { Currency, Lang } from "@/lib/i18n";

type L = Record<string, string>;
function useProducts(ids: number[]) {
  const [items, setItems] = useState<CardData[]>([]);
  const key = ids.join(",");
  useEffect(() => {
    if (!key) return;
    fetch(`/api/products?ids=${key}`).then((r) => r.json()).then(setItems);
  }, [key]);
  return key ? items : [];
}

export function CartView({ l, loggedIn, currency, lang }: { l: L; loggedIn: boolean; currency: Currency; lang: Lang }) {
  const { cart, setQty } = useStore();
  const ids = Object.keys(cart).map(Number);
  const items = useProducts(ids);
  if (!ids.length || !items.length) {
    return (
      <>
        <div className="empty-box" style={{ padding: "60px 20px" }}>{l.empty}</div>
        <div className="form-bar" style={{ marginBottom: 40 }}><Link href="/" className="btn btn-dark">{l.continue}</Link></div>
      </>
    );
  }
  const fmt = (czk: number) => formatPrice(czk, currency, lang);

  const rows = items.filter((p) => cart[p.id]);
  const total = rows.reduce((a, p) => a + (p.priceNum ?? 0) * cart[p.id], 0);
  const count = rows.reduce((a, p) => a + cart[p.id], 0);
  return (
    <>
      {!loggedIn && <div className="notice">{l.needLogin}</div>}
      <table className="cart-table">
        <thead><tr><th></th><th>{l.product}</th><th>{l.price}</th><th>{l.qty}</th><th style={{ textAlign: "right" }}>{l.total}</th><th></th></tr></thead>
        <tbody>
          {rows.map((p) => {
            const q = cart[p.id];
            const line = (p.priceNum ?? 0) * q;
            return (
              <tr key={p.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <td><img src={p.img} alt="" /></td>
                <td><Link href={`/${p.slug}.html`}>{p.name}</Link></td>
                <td>{p.priceNum ? fmt(p.priceNum) : "—"}</td>
                <td>
                  <div className="qty" style={{ width: 120 }}>
                    <button onClick={() => setQty(p.id, q - 1)}>−</button>
                    <input value={q} onChange={(e) => setQty(p.id, parseInt(e.target.value) || 0)} />
                    <button onClick={() => setQty(p.id, q + 1)}>+</button>
                  </div>
                </td>
                <td style={{ textAlign: "right" }}>{p.priceNum ? fmt(line) : "—"}</td>
                <td><button className="btn btn-light" onClick={() => setQty(p.id, 0)}>{l.remove}</button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="cart-sum">
        <span>{l.totalItems}: <b>{count}</b></span>
        <span>{l.total}: <b>{loggedIn ? fmt(total) : "—"}</b></span>
      </div>
      <div className="form-bar" style={{ marginBottom: 40 }}>
        <Link href="/" className="btn btn-dark">{l.continue}</Link>
        <button className="btn btn-primary" disabled={!loggedIn} title="Step 3">{l.checkout}</button>
      </div>
    </>
  );
}

export function WishlistView({ l, labels }: { l: L; labels: CardLabels }) {
  const { wish } = useStore();
  const items = useProducts(wish);
  if (!wish.length) return <div className="empty-box">{l.empty}</div>;
  return <div className="grid g6" style={{ marginBottom: 40 }}>{items.map((p) => <ProductCard key={p.id} p={p} labels={labels} />)}</div>;
}
