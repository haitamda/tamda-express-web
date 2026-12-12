"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

type Cart = Record<number, number>;
type Ctx = {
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
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
  return <StoreCtx.Provider value={{ cart, wish, setQty, add, toggleWish }}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("StoreProvider missing");
  return c;
}

export function setCookie(name: string, value: string, days = 365) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${days * 86400}; samesite=lax`;
}
