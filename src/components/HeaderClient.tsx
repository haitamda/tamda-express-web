"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { setCookie, useStore } from "./Store";
import { IcHeart, IcSearch, IcUser } from "./icons";
import type { Currency, Lang } from "@/lib/i18n";

export function CurrencySwitch({ currency }: { currency: Currency }) {
  const r = useRouter();
  const pick = (c: Currency) => {
    setCookie("currency", c);
    r.refresh();
  };
  return (
    <div className="cur-switch">
      <button className={currency === "CZK" ? "active" : ""} onClick={() => pick("CZK")} title="CZK">Kč</button>
      <button className={currency === "EUR" ? "active" : ""} onClick={() => pick("EUR")} title="EUR">€</button>
    </div>
  );
}

export function LangSwitch({ lang, names }: { lang: Lang; names: Record<Lang, string> }) {
  const r = useRouter();
  const [open, setOpen] = useState(false);
  const pick = (l: Lang) => {
    setCookie("sl", l);
    setOpen(false);
    r.refresh();
  };
  return (
    <div className={`lang-switch${open ? " open" : ""}`} onClick={() => setOpen(!open)} onMouseLeave={() => setOpen(false)}>
      {names[lang]}
      <span className="caret">⌵</span>
      <ul>
        {(["en", "cs", "vi"] as Lang[]).map((l) => (
          <li key={l}>
            <button className={l === lang ? "active" : ""} onClick={(e) => { e.stopPropagation(); pick(l); }}>{names[l]}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Hit = { slug: string; name: string; image: string };
export function SearchBox({ placeholder, initial }: { placeholder: string; initial?: string }) {
  const [q, setQ] = useState(initial ?? "");
  const [hits, setHits] = useState<Hit[]>([]);
  const [show, setShow] = useState(false);
  const r = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (q.trim().length < 2) return;
    timer.current = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      setHits(await res.json());
    }, 250);
  }, [q]);
  return (
    <div className="search" onMouseLeave={() => setShow(false)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setShow(false);
          r.push(`/search.html?q=${encodeURIComponent(q)}`);
        }}
      >
        <input value={q} onChange={(e) => { setQ(e.target.value); setShow(true); }} onFocus={() => setShow(true)} placeholder={placeholder} title={placeholder} />
        <button type="submit" aria-label="search"><IcSearch /></button>
      </form>
      {show && q.trim().length >= 2 && hits.length > 0 && (
        <div className="suggest">
          {hits.map((h) => (
            <Link key={h.slug} href={`/${h.slug}.html`} onClick={() => setShow(false)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={h.image} alt="" />
              <span>{h.name}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function WishIcon() {
  const { wish } = useStore();
  return (
    <Link href="/wishlist.html" className="icon-btn" aria-label="wishlist">
      <IcHeart />
      {wish.length > 0 && <span className="count">{wish.length}</span>}
    </Link>
  );
}

type AccLink = { href: string; name: string };
export function AccountMenu({ user, links, labels }: { user: string | null; links: AccLink[]; labels: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  const { cart } = useStore();
  const r = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);
  const items = Object.values(cart).reduce((a, b) => a + b, 0);
  return (
    <div className="account" ref={ref}>
      <button className={`icon-btn${open ? " open" : ""}`} onClick={() => setOpen(!open)} aria-label="account">
        <IcUser />
        <span className="caret">⌵</span>
        {user && items > 0 && <span className="count">{items}</span>}
      </button>
      {open && (
        <div className="account-dd">
          <div className="title">{user ?? labels.account}</div>
          {user && <Link href="/cart.html" onClick={() => setOpen(false)}>{labels.cart} ({items})</Link>}
          {user && <Link href="/profiles-update.html" onClick={() => setOpen(false)}>{labels.profile}</Link>}
          {links.map((l) => (
            <Link key={l.href} href={`/${l.href}.html`} onClick={() => setOpen(false)}>{l.name}</Link>
          ))}
          <div className="btns">
            {user ? (
              <button
                className="btn btn-light"
                style={{ flex: 1 }}
                onClick={() => {
                  setCookie("tde_demo_user", "", -1);
                  setOpen(false);
                  r.refresh();
                }}
              >
                {labels.signOut}
              </button>
            ) : (
              <>
                <Link className="btn btn-primary" href="/login.html" onClick={() => setOpen(false)}>{labels.signIn}</Link>
                <Link className="btn btn-light" href="/register.html" onClick={() => setOpen(false)}>{labels.register}</Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
