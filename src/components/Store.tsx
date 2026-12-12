"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

type Cart = Record<number, number>;
type Ctx = {
  date: string;
  setDate: (d: string) => void;
  cart: Cart;
  wish: number[];
  setQty: (id: number, qty: number) => void;
  add: (id: number, qty: number) => void;
  toggleWish: (id: number) => void;
};
const StoreCtx = createContext<Ctx | null>(null);

function load<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>({});
  const [wish, setWish] = useState<number[]>([]);
  const [date, setDateState] = useState("");
  useEffect(() => {
    const d = load<string>("tde_date", "");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDateState(d && d >= nextDeliveryDate() ? d : nextDeliveryDate());
    setCart(load("tde_cart", {}));
    setWish(load("tde_wish", []));
  }, []);
  const save = (k: string, v: unknown) => localStorage.setItem(k, JSON.stringify(v));
  const setQty = useCallback((id: number, qty: number) => {
    setCart((c) => {
      const n = { ...c };
      if (qty <= 0) delete n[id];
      else n[id] = qty;
      save("tde_cart", n);
      return n;
    });
  }, []);
  const add = useCallback((id: number, qty: number) => {
    setCart((c) => {
      const n = { ...c, [id]: (c[id] ?? 0) + qty };
      save("tde_cart", n);
      return n;
    });
  }, []);
  const toggleWish = useCallback((id: number) => {
    setWish((w) => {
      const n = w.includes(id) ? w.filter((x) => x !== id) : [...w, id];
      save("tde_wish", n);
      return n;
    });
  }, []);
  const setDate = useCallback((d: string) => {
    setDateState(d);
    localStorage.setItem("tde_date", JSON.stringify(d));
  }, []);
  return <StoreCtx.Provider value={{ date, setDate, cart, wish, setQty, add, toggleWish }}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("StoreProvider missing");
  return c;
}

export function setCookie(name: string, value: string, days = 365) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${days * 86400}; samesite=lax`;
}

/** yyyy-mm-dd of the next working day (Mon–Fri) after today */
export function nextDeliveryDate(from = new Date()) {
  const d = new Date(from);
  do d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6);
  return d.toISOString().slice(0, 10);
}
/** Demo rule: orders close at 14:00 on the day before delivery */
export function cutoffPassed(date: string, now = new Date()) {
  if (!date) return false;
  const c = new Date(date + "T14:00:00");
  c.setDate(c.getDate() - 1);
  return now > c;
}
export function fmtDate(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}
