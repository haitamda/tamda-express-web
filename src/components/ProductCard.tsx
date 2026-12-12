"use client";
import Link from "next/link";
import type { CardData } from "@/lib/cards";
import { useState } from "react";
import { useStore } from "./Store";
import { IcCart, IcHeart } from "./icons";

export type CardLabels = {
  loginPrice: string; loginOrder: string; inCart: string; stickerNew: string; stickerLetak: string;
  hsd: string; ean: string; tierFrom: string; perPc: string; stockLeft: string; perCase: string;
};

export function Stickers({ list, labels, discount }: { list: string[]; labels: CardLabels; discount?: number }) {
  if (!list.length && !discount) return null;
  return (
    <div className="stickers">
      {!!discount && <span className="sticker disc">-{discount}%</span>}
      {list.includes("letak") && !discount && <span className="sticker letak">{labels.stickerLetak}</span>}
      {list.includes("new") && <span className="sticker new">{labels.stickerNew}</span>}
    </div>
  );
}

export function WishButton({ id }: { id: number }) {
  const { wish, toggleWish } = useStore();
  const on = wish.includes(id);
  return (
    <button type="button" className={`wish${on ? " on" : ""}`} onClick={() => toggleWish(id)} aria-label="wishlist">
      <IcHeart filled={on} />
    </button>
  );
}

/** Quantity box bound directly to the cart, like the original (−  n  +) */
export function QtyBox({ id, step = 1, max }: { id: number; step?: number; max?: number }) {
  const { cart, setQty } = useStore();
  const q = cart[id] ?? 0;
  const set = (n: number) => setQty(id, Math.max(0, max ? Math.min(max, n) : n));
  return (
    <div className={`qty${q ? " in" : ""}`}>
      <button type="button" onClick={() => set(q - step)} aria-label="-">−</button>
      <input value={q} inputMode="numeric" onChange={(e) => set(parseInt(e.target.value) || 0)} onFocus={(e) => e.target.select()} />
      <button type="button" onClick={() => set(q + step)} aria-label="+">+</button>
    </div>
  );
}

/** Pick a quantity, then press the green cart button to add it (like the live site) */
export function BuyRow({ id, max, inCartLabel }: { id: number; max?: number; inCartLabel: string }) {
  const { cart, add } = useStore();
  const [q, setQ] = useState(1);
  const [flash, setFlash] = useState(false);
  const clamp = (n: number) => Math.max(1, max ? Math.min(max, n) : n);
  return (
    <>
      <div className="qty-row">
        <div className="qty">
          <button type="button" onClick={() => setQ(clamp(q - 1))} aria-label="-">−</button>
          <input value={q} inputMode="numeric" onChange={(e) => setQ(clamp(parseInt(e.target.value) || 1))} onFocus={(e) => e.target.select()} />
          <button type="button" onClick={() => setQ(clamp(q + 1))} aria-label="+">+</button>
        </div>
        <button
          type="button"
          className={`btn-cart${flash ? " flash" : ""}`}
          aria-label="add to cart"
          onClick={() => { add(id, q); setFlash(true); setTimeout(() => setFlash(false), 600); }}
        >
          <IcCart />
          {!!cart[id] && <span className="in-badge">{cart[id]}</span>}
        </button>
      </div>
      <div className="in-cart-note">{cart[id] ? `${cart[id]} ${inCartLabel}` : ""}</div>
    </>
  );
}

/** "188.10 Kč" → 188<sup>10</sup> Kč, like the live site */
export function PriceSup({ text, className }: { text?: string; className?: string }) {
  const m = text?.match(/^([\d,]+)\.(\d{2}) (.+)$/);
  if (!m) return <span className={className}>{text}</span>;
  return <span className={className}>{m[1]}<sup>{m[2]}</sup> {m[3]}</span>;
}

export function OfferBlock({ p, labels, big }: { p: CardData; labels: CardLabels; big?: boolean }) {
  const o = p.offer!;
  return (
    <div className={`offer${big ? " big" : ""}`}>
      <div className="price-line">
        <PriceSup className={`price-now${o.discount ? " red" : ""}`} text={p.price} />
        {!!o.discount && <PriceSup className="price-old" text={p.listPriceFmt} />}
      </div>
      <div className="feat-row"><span className="k">{labels.hsd}</span><span className="dots" /><span className="v">{o.hsd}</span></div>
      <div className="feat-row"><span className="k">{labels.ean}</span><span className="dots" /><span className="v">{o.ean}</span></div>
      <div className="feat-row tier"><span className="k">{labels.tierFrom} {o.tierQty}+</span><span className="dots" /><span className="v">{p.tierPriceFmt}{labels.perPc}</span></div>
      <div className="stock-row">
        <span className={o.stock < 20 ? "low" : ""}>{o.stock < 100 ? labels.stockLeft.replace("{n}", String(o.stock)) : labels.stockLeft.replace("{n}", ">100")}</span>
        <span>{o.caseQty} {labels.perCase}</span>
      </div>
      <BuyRow id={p.id} max={o.stock} inCartLabel={labels.inCart} />
    </div>
  );
}

export default function ProductCard({ p, labels }: { p: CardData; labels: CardLabels }) {
  const href = `/${p.slug}.html`;
  return (
    <div className="card">
      <Link href={href} className="imgbox">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.img} alt={p.name} loading="lazy" width={200} height={200} />
      </Link>
      <WishButton id={p.id} />
      <Stickers list={p.stickers} labels={labels} discount={p.offer?.discount} />
      <div className="name"><Link href={href} title={p.name}>{p.name}</Link></div>
      <div className="bottom">
        {p.offer ? (
          <OfferBlock p={p} labels={labels} />
        ) : (
          <Link href={`/login.html?return_url=${encodeURIComponent(href)}`} className="btn-login-price" rel="nofollow">
            {labels.loginPrice}
          </Link>
        )}
      </div>
    </div>
  );
}
