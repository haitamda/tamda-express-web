import Link from "next/link";
import home from "@/data/home.json";
import { Lang } from "@/lib/i18n";
import { IcMail, IcPhoneBig } from "./icons";

type FootLang = { footerCols: { title: string; links: { href: string; name: string }[] }[]; footerContact: string };
const HOURS = { vi: "(Hàng ngày từ 8:00 — 17:00)", en: "(Everyday from 8:00 — 17:00)", cs: "(Denně od 8:00 — 17:00)" };
const MAILTXT = {
  vi: ["Đừng ngần ngại liên lạc với chúng tôi khi các bạn gặp khó khăn, đội ngũ Tamda Express luôn phụng sự các bạn từ trái tim!", "From TDE with LOVE!"],
  en: ["Customer service by email", ""],
  cs: ["Zákaznický servis e-mailem", ""],
};

export default function Footer({ lang }: { lang: Lang }) {
  const f = (home as unknown as Record<Lang, FootLang>)[lang];
  return (
    <footer className="site">
      <div className="container">
        <div className="cols">
          <ul className="footer-contact">
            <li>
              <IcPhoneBig />
              <div>
                <p><a href="tel:210323888"><strong>210 323 888</strong></a></p>
                <p>{HOURS[lang]}</p>
              </div>
            </li>
            <li>
              <IcMail />
              <div>
                <p><a href="mailto:tde@tamda.eu"><strong>tde@tamda.eu</strong></a></p>
                <p>{MAILTXT[lang][0]}</p>
                {MAILTXT[lang][1] && <p style={{ marginTop: 14 }}>{MAILTXT[lang][1]}</p>}
              </div>
            </li>
          </ul>
          {f.footerCols.map((c) => (
            <div key={c.title}>
              <h4>{c.title}</h4>
              <ul>
                {c.links.map((l) => (
                  <li key={l.href}><Link href={`/${l.href}.html`}>{l.name}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="copyright">© 2012 - {new Date().getFullYear()} Tamda Express</div>
      </div>
    </footer>
  );
}
