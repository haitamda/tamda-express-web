"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CardData } from "@/lib/cards";
import { formatPrice } from "@/lib/money";
import type { Currency, Lang } from "@/lib/i18n";
import { cutoffPassed, fmtDate, useStore } from "./Store";
import { IcCart } from "./icons";

export function useCartProducts() {
  const { cart } = useStore();
  const key = Object.keys(cart).sort().join(",");
  const [items, setItems] = useState<CardData[]>([]);
  useEffect(() => {
    if (!key) return;
    fetch(`/api/products?ids=${key}`).then((r) => r.json()).then(setItems);
  }, [key]);
  return key ? items.filter((p) => cart[p.id]) : [];
}

export function DeliveryBar({ l }: { l: Record<string, string> }) {
  const { date, setDate } = useStore();
  const passed = cutoffPassed(date, new Date());
  return (
    <div className="delivery-bar">
      <DateBox value={date} onChange={setDate} />
      {passed ? <b className="red">TDE Dry: {l.cutoffPassed}</b> : <span className="ok">TDE Dry: {l.cutoffOk}</span>}
      <span className="orange">{l.pickupPromo}</span>
    </div>
  );
}

export function AddressButton({ text }: { text: string }) {
  return (
    <Link href="/my-address.html" className="addr-btn">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 6h13v10H1zM14 9h4l3 3v4h-7" /><circle cx="5" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></svg>
      {text}
      <span style={{ fontSize: 9 }}>⌵</span>
    </Link>
  );
}

export function MiniCart({ currency, lang }: { currency: Currency; lang: Lang }) {
  const { cart } = useStore();
  const items = useCartProducts();
  const count = Object.values(cart).filter(Boolean).length;
  const total = items.reduce((a, p) => a + (p.priceNum ?? 0) * (cart[p.id] ?? 0), 0);
  return (
    <Link href="/cart.html" className="mini-cart">
      <span className="ic"><IcCart />{count > 0 && <span className="count">{count}</span>}</span>
      <b>{formatPrice(total, currency, lang)}</b>
      <span className="go">↗</span>
    </Link>
  );
}

export function DateBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="date-box">
      <span>{fmtDate(value)}</span>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
      <input type="date" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

