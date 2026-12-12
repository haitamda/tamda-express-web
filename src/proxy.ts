import { NextRequest, NextResponse } from "next/server";

const DISPATCH: Record<string, string> = {
  "auth.login_form": "/login.html",
  "profiles.add": "/register.html",
  "profiles.update": "/profiles-update.html",
  "checkout.cart": "/cart.html",
  "products.search": "/search.html",
  "orders.search": "/order.html",
  "wishlist.view": "/wishlist.html",
  "profiles.dashboard": "/dashboard.html",
  "checkout.checkout": "/cart.html",
  "auth.recover_password": "/recover-password.html",
};

export function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();
  const sl = url.searchParams.get("sl");
  const cur = url.searchParams.get("currency");
  // ?sl=xx and ?currency=XXX behave like the original site: remember choice in a cookie
  if (sl || cur) {
    url.searchParams.delete("sl");
    url.searchParams.delete("currency");
    const res = NextResponse.redirect(url);
    if (sl && ["vi", "en", "cs"].includes(sl)) res.cookies.set("sl", sl, { path: "/", maxAge: 31536000 });
    if (cur && ["CZK", "EUR"].includes(cur.toUpperCase())) res.cookies.set("currency", cur.toUpperCase(), { path: "/", maxAge: 31536000 });
    return res;
  }
  // legacy CS-Cart URLs: /index.php?dispatch=...
  if (url.pathname === "/index.php") {
    const d = url.searchParams.get("dispatch") ?? "";
    const target = DISPATCH[d];
    url.searchParams.delete("dispatch");
    url.pathname = target ?? "/";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|api|img|icon.png).*)"] };
