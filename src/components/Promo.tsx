import Link from "next/link";
import { Lang, t } from "@/lib/i18n";

export type PromoData = { href: string; img: string; title: string; date: string; daysLeft: string };
export default function Promo({ p, lang }: { p: PromoData; lang: Lang }) {
  return (
    <div className="promo">
      <Link href={`/${p.href}.html`} className="im">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.img} alt="" loading="lazy" />
      </Link>
      <div className="body">
        <div className="days">{t(lang, "daysLeftPre")}<span>{p.daysLeft}</span>{t(lang, "daysLeftPost")}</div>
        <div>
          <Link href={`/${p.href}.html`} className="tt">{p.title}</Link>
          <div className="dt">{p.date}</div>
        </div>
      </div>
    </div>
  );
}
