import Link from "next/link";
import home from "@/data/home.json";
import Hero from "@/components/Hero";
import Promo, { PromoData } from "@/components/Promo";
import ProductGrid from "@/components/ProductGrid";
import Newsletter from "@/components/Newsletter";
import { IcFacebook, IcInstagram, IcYoutube } from "@/components/icons";
import { idsToProducts } from "@/lib/catalog";
import { toCards } from "@/lib/cards";
import { gridLabels } from "@/lib/labels";
import { getSession } from "@/lib/session";
import { Lang, t } from "@/lib/i18n";

type Slide = { href: string; bg: string | null; img: string | null; title: string; titleStyle: string; descr: string };
type HomeLang = { hero: Slide[]; tiles: Slide[]; promos: PromoData[]; tabs: string[]; newsletter: string; social: { text: string; links: string[] } };
const NL = {
  vi: ["Giữ kết nối", "Thông tin luôn cập nhật", "Đăng ký nhận thông tin mới nhất về AKCE, Leták!"],
  en: ["Stay Connected", "Information always updated", "Sign up to receive the latest information about AKCE, Leták!"],
  cs: ["Zůstaňte v kontaktu", "Informace vždy aktuální", "Přihlaste se k odběru novinek o AKCE, Leták!"],
};
const SOC = {
  vi: ["Theo dõi chúng tôi", "Tham gia cùng chúng tôi", "để là người đầu tiên nhận được các thông tin mới nhất!"],
  en: ["Get social", "Join us in the group", "and be the first to know all promotions and offers!"],
  cs: ["Sledujte nás", "Přidejte se k nám", "a buďte první, kdo se dozví o všech akcích!"],
};

export default async function Home() {
  const s = await getSession();
  const lang: Lang = s.lang;
  const h = (home as unknown as Record<Lang, HomeLang>)[lang];
  const popular = toCards(idsToProducts((home as { popular: number[] }).popular), s);
  const icons = [IcFacebook, IcInstagram, IcYoutube];
  return (
    <>
      <Hero slides={h.hero} />
      <div className="container">
        <h2 className="section-title" style={{ marginTop: 10 }}>{h.tabs[0]}</h2>
        <ProductGrid items={popular} labels={gridLabels(lang)} toolbar={false} />
      </div>
      <section className="minigame">
        <div className="container">
          <h2>{t(lang, "miniGame")}</h2>
          <div className="promo-row">
            {h.promos.map((p) => <Promo key={p.href} p={p} lang={lang} />)}
          </div>
          <Link href="/promotion.html" className="btn">{t(lang, "viewAll")}</Link>
        </div>
      </section>
      <div className="container">
        <div className="tiles">
          {[0, 2, 4, 6, 1, 3, 5, 7].map((k) => h.tiles[k]).filter(Boolean).map((x) => (
            <Link key={x.href} href={x.href} className="tile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {x.img && <img src={x.img} alt="" loading="lazy" />}
              <div>{x.title}</div>
            </Link>
          ))}
        </div>
        <div className="connect">
          <div>
            <h3>{NL[lang][0]}</h3>
            <p>{NL[lang][1]}<br />{NL[lang][2]}</p>
            <Newsletter label={t(lang, "subscribe")} />
          </div>
          <div>
            <h3>{SOC[lang][0]}</h3>
            <p>{SOC[lang][1]}<br />{SOC[lang][2]}</p>
            <div className="social">
              {h.social.links.map((u, k) => {
                const I = icons[k];
                return <a key={u} href={u} target="_blank" rel="noreferrer">{I && <I />}</a>;
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
