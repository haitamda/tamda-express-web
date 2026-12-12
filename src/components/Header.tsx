import Link from "next/link";
import home from "@/data/home.json";
import { menu } from "@/lib/catalog";
import { LANG_NAMES, Currency, Lang, t } from "@/lib/i18n";
import { AccountMenu, CurrencySwitch, LangSwitch, SearchBox, WishIcon } from "./HeaderClient";
import { IcPhone } from "./icons";
import { AddressButton, DeliveryBar, MiniCart } from "./LoggedInBits";

const QUICK = [
  { slug: "hang-mat-and-dong-lanh", icon: "temperature_mvb9-lj.png", name: { vi: "TDE Fresh", en: "TDE Fresh", cs: "TDE Fresh" }, label: "new" },
  { slug: "gastro", icon: "Gastro-4.png", name: { vi: "GASTRO", en: "GASTRO", cs: "GASTRO" } },
  { slug: "letak", icon: "crown.png", name: { vi: "Leták", en: "Leták", cs: "Leták" }, label: "hot" },
  { slug: "new", icon: "new.png", name: { vi: "Hàng mới về", en: "New Arrival", cs: "Novinky" } },
  { slug: "promotion", icon: "promotion.png", name: { vi: "Mini game", en: "Mini game", cs: "Mini game" }, label: "hot" },
] as const;
const LABEL_TEXT = { new: { vi: "Mới", en: "New", cs: "Nové" }, hot: { vi: "Hot", en: "Hot", cs: "Hot" } };

const ADDR = { vi: "Địa chỉ giao hàng (demo)", en: "Delivery address (demo)", cs: "Doručovací adresa (demo)" };
const ACC_LINKS: Record<Lang, [string, string][]> = {
  vi: [["wishlist", "Danh sách yêu thích"], ["dashboard", "Tài khoản của tôi"], ["csv-order", "Đặt hàng từ CSV"], ["my-message", "Tin nhắn"], ["deleted-carts", "Giỏ hàng đã xóa"]],
  en: [["wishlist", "Wishlist"], ["dashboard", "My account"], ["csv-order", "Order from CSV"], ["my-message", "Messages"], ["deleted-carts", "Deleted carts"]],
  cs: [["wishlist", "Seznam přání"], ["dashboard", "Můj účet"], ["csv-order", "Objednávka z CSV"], ["my-message", "Zprávy"], ["deleted-carts", "Smazané košíky"]],
};
const accIn = (l: Lang) => ACC_LINKS[l].map(([href, name]) => ({ href, name }));

type HomeLang = { topbar: { html: string }; strings: { search: string }; account: { href: string; name: string }[] };

export default function Header({ lang, currency, user }: { lang: Lang; currency: Currency; user: string | null }) {
  const h = (home as unknown as Record<Lang, HomeLang>)[lang];
  return (
    <header>
      <div className="pp-bar" dangerouslySetInnerHTML={{ __html: h.topbar.html }} />
      <div className="top-panel">
        <div className="container">
          <div className="tp-phone">
            <IcPhone />
            <a href="tel:210323888">210 323 888</a>
            <span style={{ fontSize: 9 }}>⌵</span>
            <div className="dd">
              <div><b>210 323 888</b></div>
              <div>{t(lang, "phoneHours")}</div>
              <div><a href="mailto:tde@tamda.eu">tde@tamda.eu</a></div>
              <div>Libušská 126, Praha</div>
            </div>
          </div>
          {user && (
            <DeliveryBar l={{ deliveryDate: t(lang, "deliveryDate"), cutoffPassed: t(lang, "cutoffPassed"), cutoffOk: t(lang, "cutoffOk"), pickupPromo: t(lang, "pickupPromo") }} />
          )}
          <div className="tp-right">
            <CurrencySwitch currency={currency} />
            <LangSwitch lang={lang} names={LANG_NAMES} />
          </div>
        </div>
      </div>
      <div className="header-main">
        <div className="container">
          <Link href="/" className="logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/img/logo_${lang}.svg`} alt="Tamda Express" />
          </Link>
          <SearchBox placeholder={h.strings.search} />
          <div className="header-icons">
            <WishIcon />
            <AccountMenu
              user={user}
              links={user ? accIn(lang) : h.account}
              labels={{
                account: t(lang, "myAccount"),
                signIn: t(lang, "signIn"),
                register: t(lang, "register"),
                signOut: t(lang, "signOut"),
                cart: t(lang, "cartTitle"),
                profile: t(lang, "profile"),
              }}
            />
          </div>
        </div>
      </div>
      <div className="quick-menu">
        <div className="container">
          <ul>
            {QUICK.map((q) => (
              <li key={q.slug}>
                <Link href={`/${q.slug}.html`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/img/icons/${q.icon}`} alt="" />
                  <span>{q.name[lang]}</span>
                  {"label" in q && <span className={`m-label ${q.label}`}>{LABEL_TEXT[q.label][lang]}</span>}
                </Link>
              </li>
            ))}
          </ul>
          {user && <AddressButton text={ADDR[lang]} />}
        </div>
      </div>
      <nav className="main-nav">
        <div className="container">
          <ul>
            {menu.map((top) => (
              <li key={top.slug}>
                <Link href={`/${top.slug}.html`}>{top.name[lang]}</Link>
                {top.children && (
                  <div className="mega">
                    <div className="mega-grid">
                      {top.children.map((c) => (
                        <div className="mega-col" key={c.slug}>
                          <Link href={`/${c.slug}.html`}>{c.name[lang]}</Link>
                          {c.children && (
                            <ul>
                              {c.children.map((g) => (
                                <li key={g.slug}><Link href={`/${g.slug}.html`}>{g.name[lang]}</Link></li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {user && <MiniCart currency={currency} lang={lang} />}
        </div>
      </nav>
    </header>
  );
}
