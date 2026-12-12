import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import home from "@/data/home.json";
import promotions from "@/data/promotions.json";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductGrid from "@/components/ProductGrid";
import Promo, { PromoData } from "@/components/Promo";
import { BuyBox, Stickers, WishButton } from "@/components/ProductCard";
import { Tabs, ZoomImage } from "@/components/ProductClient";
import { LoginForm, RegisterForm } from "@/components/AuthForms";
import { CartView, WishlistView } from "@/components/CartView";
import {
  brands, categoryPath, demoPrice, findCategory, formatPrice, getProductBySlug, idsToProducts, img, productDetail, SPECIAL,
} from "@/lib/catalog";
import { page, Source } from "@/lib/listing";
import { toCards } from "@/lib/cards";
import { gridLabels, sortsFor } from "@/lib/labels";
import { getSession } from "@/lib/session";
import { Lang, t } from "@/lib/i18n";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };
type Session = Awaited<ReturnType<typeof getSession>>;
const clean = (s: string) => decodeURIComponent(s).replace(/\.html$/, "");
type HomeLang = { footerCols: { title: string; links: { href: string; name: string }[] }[]; account: { href: string; name: string }[] };
const H = home as unknown as Record<Lang, HomeLang>;

const ACCOUNT_PAGES: Record<string, Record<Lang, string>> = {
  order: { vi: "Đơn hàng", en: "Orders", cs: "Objednávky" },
  "my-address": { vi: "Địa chỉ", en: "Address", cs: "Adresy" },
  "search-list": { vi: "Danh sách tìm kiếm", en: "My Search list", cs: "Můj seznam hledání" },
  "my-message": { vi: "Tin nhắn của tôi", en: "My messages", cs: "Moje zprávy" },
  purchased: { vi: "Sản phẩm đã mua", en: "Purchased products", cs: "Zakoupené produkty" },
  "profiles-update": { vi: "Hồ sơ", en: "Profile details", cs: "Profil" },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = clean((await params).slug);
  const { lang } = await getSession();
  const c = findCategory(slug);
  if (c) return { title: c.name[lang] };
  const p = getProductBySlug(slug);
  if (p) return { title: p.name };
  return { title: "Tamda Express" };
}

function home_(lang: Lang) {
  return { href: "/", name: t(lang, "home") };
}

export default async function Page({ params, searchParams }: Props) {
  const slug = clean((await params).slug);
  const sp = await searchParams;
  const s = await getSession();
  const { lang } = s;

  // --- special pages
  if (slug === "login") return <LoginPage s={s} returnUrl={sp.return_url ?? "/"} />;
  if (slug === "register") return <RegisterPage lang={lang} />;
  if (slug === "cart") return <CartPage s={s} />;
  if (slug === "wishlist") return <Simple lang={lang} title={t(lang, "wishlist")}><WishlistView l={{ empty: t(lang, "wishlistEmpty") }} labels={gridLabels(lang)} /></Simple>;
  if (slug === "search") return <SearchPage s={s} q={sp.q ?? ""} />;
  if (slug === "brand") return <BrandsPage lang={lang} q={sp.q ?? ""} page={Number(sp.page ?? 1)} />;
  if (slug === "promotion") return <PromotionsPage lang={lang} />;
  if (ACCOUNT_PAGES[slug]) return <AccountPage s={s} slug={slug} />;
  if (SPECIAL[slug]) return <Listing s={s} title={SPECIAL[slug][lang]} crumbs={[home_(lang), { name: SPECIAL[slug][lang] }]} source={{ kind: "special", key: slug }} />;

  // --- category
  const cat = findCategory(slug);
  if (cat) {
    const path = categoryPath(slug);
    return (
      <Listing
        s={s}
        title={cat.name[lang]}
        crumbs={[home_(lang), ...path.map((n, k) => (k < path.length - 1 ? { href: `/${n.slug}.html`, name: n.name[lang] } : { name: n.name[lang] }))]}
        subs={cat.children?.map((c) => ({ slug: c.slug, name: c.name[lang] }))}
        source={{ kind: "cat", key: slug }}
      />
    );
  }
  // --- product
  const p = getProductBySlug(slug);
  if (p) return <ProductPage s={s} slug={slug} />;
  // --- brand
  const b = brands.find((x) => x.slug === slug);
  if (b) return <Listing s={s} title={`${t(lang, "brandPrefix")} :: ${b.name}`} crumbs={[home_(lang), { href: "/brand.html", name: t(lang, "brands") }, { name: b.name }]} source={{ kind: "brand", key: b.slug }} />;
  // --- promotion detail
  const pr = (promotions as PromoData[]).find((x) => x.href === slug);
  if (pr) return <Simple lang={lang} title={pr.title}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={pr.img.replace("/330/200/", "/990/600/")} alt="" style={{ maxWidth: 660, borderRadius: 10 }} />
    <p>{pr.date}</p><p className="notice">{t(lang, "pageSoon")}</p>
  </Simple>;
  // --- info pages from footer
  for (const col of H[lang].footerCols) {
    const l = col.links.find((x) => x.href === slug);
    if (l) return <Simple lang={lang} title={l.name}><p className="notice">{t(lang, "pageSoon")}</p></Simple>;
  }
  if (slug === "recover-password") return <Simple lang={lang} title={t(lang, "forgot")}><p className="notice">{t(lang, "pageSoon")}</p></Simple>;
  notFound();
}

/* ---------------------------------------------------------------- */

function Simple({ lang, title, children }: { lang: Lang; title: string; children: React.ReactNode }) {
  return (
    <div className="container">
      <Breadcrumbs items={[home_(lang), { name: title }]} />
      <h1 className="page-title">{title}</h1>
      <div style={{ marginBottom: 40 }}>{children}</div>
    </div>
  );
}

function Listing({ s, title, crumbs, source, subs }: { s: Session; title: string; crumbs: { href?: string; name: string }[]; source: Source; subs?: { slug: string; name: string }[] }) {
  const { items, total } = page(source, { sort: "product-asc", disc: false, isNew: false }, 0, s);
  return (
    <div className="container">
      <Breadcrumbs items={crumbs} />
      <h1 className="page-title title-line">{title}</h1>
      {subs && subs.length > 0 && (
        <div className="subcats">
          {subs.map((c) => <Link key={c.slug} href={`/${c.slug}.html`}>{c.name}</Link>)}
        </div>
      )}
      <ProductGrid key={source.kind + source.key} items={items} total={total} source={source} labels={gridLabels(s.lang)} sorts={sortsFor(s.lang)} />
    </div>
  );
}

function ProductPage({ s, slug }: { s: Session; slug: string }) {
  const { lang } = s;
  const p = getProductBySlug(slug)!;
  const d = productDetail(p);
  const path = d.categorySlug ? categoryPath(d.categorySlug) : [];
  const labels = gridLabels(lang);
  const featLabel = (k: string) => ({ HSD: t(lang, "expiry"), EAN: t(lang, "ean"), "Nhãn hiệu": t(lang, "brand"), "Dung tích": { vi: "Dung tích", en: "Volume", cs: "Objem" }[lang] } as Record<string, string>)[k] ?? k;
  const brandSlug = (name: string) => brands.find((b) => b.name.toLowerCase() === name.toLowerCase())?.slug;
  const feats = d.features.map((f) => (
    <div className="feat-row" key={f.label}>
      <span className="k">{featLabel(f.label)}</span><span className="dots" />
      <span className="v">{f.label === "Nhãn hiệu" && brandSlug(f.value) ? <Link href={`/${brandSlug(f.value)}.html`}>{f.value}</Link> : f.value}</span>
    </div>
  ));
  const related = toCards(idsToProducts(d.related), s);
  return (
    <div className="container">
      <Breadcrumbs items={[home_(lang), ...path.map((n) => ({ href: `/${n.slug}.html`, name: n.name[lang] })), { name: p.name }]} />
      <div className="pb">
        <div className="pb-img">
          <ZoomImage small={img(p.image, 240)} large={img(p.image, 500)} alt={p.name} />
          <WishButton id={p.id} />
          <Stickers list={p.stickers} labels={labels} />
        </div>
        <div className="pb-right">
          <h1>{p.name}</h1>
          {s.user ? (
            <div style={{ maxWidth: 320, marginBottom: 16 }}>
              <div className="price" style={{ fontSize: 26, fontWeight: 600, marginBottom: 12 }}>{formatPrice(demoPrice(p), s.currency, lang)}</div>
              <BuyBox id={p.id} labels={labels} />
            </div>
          ) : (
            <Link href={`/login.html?return_url=/${p.slug}.html`} className="btn btn-light" style={{ fontSize: 14, marginBottom: 16 }}>{t(lang, "loginToSeePrice")}</Link>
          )}
          {feats}
        </div>
      </div>
      {related.length > 0 && (
        <>
          <h2 className="section-title" style={{ marginTop: 40 }}>{t(lang, "related")}</h2>
          <ProductGrid items={related} labels={labels} toolbar={false} />
        </>
      )}
      <Tabs
        tabs={[
          { title: t(lang, "info"), node: <div className="feat-grid">{feats}<div style={{ marginTop: 10 }}><Link href={`/search.html?q=${encodeURIComponent(p.name.split(" ").slice(0, 2).join(" "))}`} className="btn btn-light">{t(lang, "findSimilar")}</Link></div></div> },
          ...(d.description.replace(/<[^>]+>/g, "").trim() ? [{ title: t(lang, "description"), html: d.description }] : []),
        ]}
      />
    </div>
  );
}

function LoginPage({ s, returnUrl }: { s: Session; returnUrl: string }) {
  const { lang } = s;
  return (
    <div className="container">
      <Breadcrumbs items={[home_(lang), { name: t(lang, "signIn") }]} />
      <h1 className="page-title">{t(lang, "signIn")}</h1>
      <p className="notice">{t(lang, "demoNote")}</p>
      <div className="login-wrap">
        <LoginForm returnUrl={returnUrl} l={{ email: t(lang, "email"), password: t(lang, "password"), forgot: t(lang, "forgot"), remember: t(lang, "remember"), signIn: t(lang, "signIn") }} />
        <div className="reg-hint">
          <h3>{t(lang, "noAccount")}</h3>
          <p>{t(lang, "noAccountText")}</p>
          <Link href="/register.html" className="btn btn-primary">{t(lang, "registerNew")}</Link>
        </div>
      </div>
    </div>
  );
}

const REG: Record<Lang, Record<string, string>> = {
  vi: { company: "Tên công ty", ico: "IČO", dic: "DIČ", first: "Tên", last: "Họ", phone: "Điện thoại", email: "Email", pass: "Mật khẩu", pass2: "Xác nhận mật khẩu", street: "Địa chỉ", city: "Thành phố", zip: "Mã bưu điện", terms: "Tôi đồng ý với Điều khoản & Dịch vụ", done: "Đã gửi đăng ký (bản demo, chưa lưu).", title: "Đăng ký tài khoản mới" },
  en: { company: "Company", ico: "Company ID (IČO)", dic: "VAT ID (DIČ)", first: "First name", last: "Last name", phone: "Phone", email: "Email", pass: "Password", pass2: "Confirm password", street: "Address", city: "City", zip: "ZIP code", terms: "I agree to the Business conditions", done: "Registration submitted (demo, not saved).", title: "Register for a new account" },
  cs: { company: "Firma", ico: "IČO", dic: "DIČ", first: "Jméno", last: "Příjmení", phone: "Telefon", email: "Email", pass: "Heslo", pass2: "Potvrzení hesla", street: "Adresa", city: "Město", zip: "PSČ", terms: "Souhlasím s obchodními podmínkami", done: "Registrace odeslána (demo, neuloženo).", title: "Registrovat nový účet" },
};
function RegisterPage({ lang }: { lang: Lang }) {
  const r = REG[lang];
  return (
    <div className="container" style={{ maxWidth: 900 }}>
      <Breadcrumbs items={[home_(lang), { name: r.title }]} />
      <h1 className="page-title">{r.title}</h1>
      <p className="notice">{t(lang, "demoNote")}</p>
      <RegisterForm
        l={{ terms: r.terms, register: t(lang, "register"), done: r.done }}
        fields={[
          [{ name: "company", label: r.company, req: true }],
          [{ name: "ico", label: r.ico, req: true }, { name: "dic", label: r.dic }],
          [{ name: "first", label: r.first, req: true }, { name: "last", label: r.last, req: true }],
          [{ name: "email", label: r.email, type: "email", req: true }, { name: "phone", label: r.phone, type: "tel", req: true }],
          [{ name: "street", label: r.street, req: true }],
          [{ name: "city", label: r.city, req: true }, { name: "zip", label: r.zip, req: true }],
          [{ name: "pass", label: r.pass, type: "password", req: true }, { name: "pass2", label: r.pass2, type: "password", req: true }],
        ]}
      />
      <div style={{ height: 40 }} />
    </div>
  );
}

function CartPage({ s }: { s: Session }) {
  const { lang } = s;
  return (
    <div className="container">
      <Breadcrumbs items={[home_(lang), { name: t(lang, "cartTitle") }]} />
      <div style={{ height: 22 }} />
      <CartView
        loggedIn={!!s.user}
        currency={s.currency}
        lang={lang}
        l={{
          empty: t(lang, "cartEmpty"), continue: t(lang, "continueShopping"), checkout: t(lang, "checkout"), total: t(lang, "total"),
          totalItems: t(lang, "totalItems"), qty: t(lang, "qty"), price: t(lang, "price"), remove: t(lang, "remove"), product: "",
          needLogin: t(lang, "loginToSeePrice"),
        }}
      />
    </div>
  );
}

function SearchPage({ s, q }: { s: Session; q: string }) {
  return <Listing s={s} title={`${t(s.lang, "searchResults")}${q ? `: ${q}` : ""}`} crumbs={[home_(s.lang), { name: t(s.lang, "searchResults") }]} source={{ kind: "search", key: q }} />;
}

function BrandsPage({ lang, q, page }: { lang: Lang; q: string; page: number }) {
  const list = brands.filter((b) => b.name.toLowerCase().includes(q.toLowerCase()));
  const per = 30;
  const pages = Math.max(1, Math.ceil(list.length / per));
  const cur = list.slice((page - 1) * per, page * per);
  return (
    <div className="container">
      <Breadcrumbs items={[home_(lang), { name: t(lang, "brands") }]} />
      <div style={{ display: "flex", alignItems: "center" }}>
        <h1 className="page-title">{t(lang, "ourBrands")}</h1>
        <form className="brand-search" action="/brand.html">
          <input name="q" defaultValue={q} />
        </form>
      </div>
      <div className="brand-grid">
        {cur.map((b) => (
          <Link key={b.slug} href={`/${b.slug}.html`}>
            <div className={`bimg${b.img ? " has-img" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {b.img ? <img src={b.img} alt={b.name} /> : <span>{b.name.charAt(0).toUpperCase()}</span>}
            </div>
            {b.name}
          </Link>
        ))}
      </div>
      {pages > 1 && (
        <div className="pagination">
          {Array.from({ length: pages }, (_, k) => k + 1).map((n) =>
            n === page ? <span key={n} className="cur">{n}</span> : <Link key={n} href={`/brand.html?page=${n}${q ? `&q=${q}` : ""}`}>{n}</Link>
          )}
        </div>
      )}
    </div>
  );
}

function PromotionsPage({ lang }: { lang: Lang }) {
  const title = { vi: "Chương trình Mini game", en: "Mini game promotions", cs: "Mini game akce" }[lang];
  return (
    <Simple lang={lang} title={title}>
      <div className="promo-list">
        {(promotions as PromoData[]).map((p) => <Promo key={p.href} p={p} lang={lang} />)}
      </div>
    </Simple>
  );
}

function AccountPage({ s, slug }: { s: Session; slug: string }) {
  const { lang } = s;
  const title = ACCOUNT_PAGES[slug][lang];
  if (!s.user) return <LoginPage s={s} returnUrl={`/${slug}.html`} />;
  return (
    <div className="container">
      <Breadcrumbs items={[home_(lang), { name: title }]} />
      <h1 className="page-title">{title}</h1>
      <div className="account-layout">
        <ul className="account-nav">
          {Object.entries(ACCOUNT_PAGES).map(([k, v]) => (
            <li key={k}><Link href={`/${k}.html`} className={k === slug ? "active" : ""}>{v[lang]}</Link></li>
          ))}
          <li><Link href="/wishlist.html">{t(lang, "wishlist")}</Link></li>
        </ul>
        <div>
          <div className="empty-box">{t(lang, "pageSoon")}</div>
        </div>
      </div>
    </div>
  );
}
