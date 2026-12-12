import type { Metadata } from "next";
import "@fontsource/noto-sans/300.css";
import "@fontsource/noto-sans/400.css";
import "@fontsource/noto-sans/500.css";
import "@fontsource/noto-sans/600.css";
import "@fontsource/noto-sans/700.css";
import "@fontsource/noto-sans/900.css";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookieBar from "@/components/CookieBar";
import { StoreProvider } from "@/components/Store";
import { getSession } from "@/lib/session";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: { default: "Tamda Express - Giao hàng tận nơi", template: "%s" },
  description: "Tamda Express - velkoobchod, giao hàng tận nơi",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, currency, user } = await getSession();
  return (
    <html lang={lang}>
      <body>
        <StoreProvider>
          <Header lang={lang} currency={currency} user={user} />
          <main>{children}</main>
          <Footer lang={lang} />
          <CookieBar text={t(lang, "cookieText")} more={t(lang, "cookieMore")} ok={t(lang, "cookieOk")} />
        </StoreProvider>
      </body>
    </html>
  );
}
