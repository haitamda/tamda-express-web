"use client";
import Link from "next/link";
import { useState } from "react";
import type { CardData } from "@/lib/cards";
import { useStore } from "./Store";
import { IcCart, IcHeart } from "./icons";

export type CardLabels = { loginPrice: string; loginOrder: string; inCart: string; stickerNew: string; stickerLetak: string };

export function Stickers({ list, labels }: { list: string[]; labels: CardLabels }) {
  if (!list.length) return null;
  return (
    <div className="stickers">
      {list.includes("letak") && <span className="sticker letak">{labels.stickerLetak}</span>}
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

export function BuyBox({ id, labels }: { id: number; labels: CardLabels }) {
  const { cart, add } = useStore();
  const [q, setQ] = useState(1);
  return (
    <>
      <div className="qty-row">
        <div className="qty">
          <button type="button" onClick={() => setQ(Math.max(1, q - 1))}>−</button>
          <input value={q} inputMode="numeric" onChange={(e) => setQ(Math.max(1, parseInt(e.target.value) || 1))} />
          <button type="button" onClick={() => setQ(q + 1)}>+</button>
        </div>
        <button type="button" className="btn-cart" onClick={() => add(id, q)} aria-label="add to cart"><IcCart /></button>
      </div>
      <div className="in-cart-note">{cart[id] ? `${cart[id]} ${labels.inCart}` : ""}</div>
    </>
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
      <Stickers list={p.stickers} labels={labels} />
      <div className="name"><Link href={href} title={p.name}>{p.name}</Link></div>
      <div className="bottom">
        {p.price ? (
          <>
            <div className="price">{p.price}</div>
            <BuyBox id={p.id} labels={labels} />
          </>
        ) : (
          <Link href={`/login.html?return_url=${encodeURIComponent(href)}`} className="btn-login-price" rel="nofollow">
            {labels.loginPrice}
          </Link>
        )}
      </div>
    </div>
  );
}
