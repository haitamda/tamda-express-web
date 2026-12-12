"use client";
import Link from "next/link";
import { useState } from "react";
import type { CardData } from "@/lib/cards";
import type { Currency, Lang } from "@/lib/i18n";
import { formatPrice } from "@/lib/money";
import { cutoffPassed, useStore } from "./Store";
import { DateBox, useCartProducts } from "./LoggedInBits";

/* DEMO rules taken from the survey of the live site; real values come from the backend in step 3 */
const MIN_ORDER = 2000;
const FREE_SHIPPING = 5000;
const DELIVERY_FEE = 198;
const PICKUP_DISCOUNT = 0.02;

const T = {
  vi: {
    title: "Xem giỏ hàng", update: "Cập Nhật", csv: "Đặt hàng từ CSV", note: "Lưu ý:", note1: "- Vui lòng kiểm tra số lượng và giá cả trước khi gửi đơn hàng!",
    note2: "- Dưới đây là ngày giao dự kiến. Chúng tôi sẽ báo qua SMS nếu có thay đổi, vui lòng kiểm tra lại số điện thoại ở địa chỉ giao hàng.",
    code: "Mã", min: "Mua tối thiểu", stock: "Còn hàng", perCase: "Ks/krt", del: "Xóa",
    minWarn: "Giá trị đơn hàng tối thiểu là {min}, vui lòng đặt thêm: {need}", freeShip: "Mua thêm {need} để được miễn phí vận chuyển.",
    billing: "Địa chỉ thanh toán", shipping: "Địa chỉ giao hàng", recipient: "Người nhận", phone: "Điện thoại", address: "Địa chỉ",
    shipFor: "Giao hàng cho", weight: "Nặng", deliver: "Chở đi", pickup: "Đến lấy — Miễn phí", pickupDisc: "Giảm 2%", free: "Miễn phí",
    summary: "Tổng quan", items: "Số lượng sản phẩm", goods: "Tiền hàng", shipCost: "Vận chuyển", discount: "Giảm giá tự lấy", total: "Tổng đơn hàng",
    invoice: "Hoá đơn", dnote: "Giấy giao hàng", comment: "Ghi chú đơn hàng", terms: "Tôi đồng ý với Điều khoản & Dịch vụ", gdpr: "Tôi đồng ý với việc xử lý dữ liệu cá nhân (GDPR)",
    place: "Đặt hàng", cont: "Tiếp tục mua hàng", empty: "Giỏ hàng của bạn đang trống!", done: "Đơn hàng demo đã được ghi nhận (chưa gửi đến hệ thống thật).",
    cutoff: "Đã quá thời hạn gửi đơn, hãy chọn ngày giao khác!",
  },
  en: {
    title: "Cart contents", update: "Update", csv: "Order from CSV", note: "Note:", note1: "- Please check quantities and prices before sending the order!",
    note2: "- The delivery date below is an estimate. We will notify you by SMS of any change, please check the phone number in the shipping address.",
    code: "Code", min: "Min. order", stock: "In stock", perCase: "pcs/case", del: "Remove",
    minWarn: "Minimum order value is {min}, please add: {need}", freeShip: "Buy {need} more for free shipping.",
    billing: "Billing address", shipping: "Shipping address", recipient: "Recipient", phone: "Phone", address: "Address",
    shipFor: "Shipping for", weight: "Weight", deliver: "Delivery", pickup: "Pickup — Free", pickupDisc: "2% off", free: "Free",
    summary: "Summary", items: "Products", goods: "Subtotal", shipCost: "Shipping", discount: "Pickup discount", total: "Order total",
    invoice: "Invoice", dnote: "Delivery note", comment: "Order comment", terms: "I agree to the Business conditions", gdpr: "I agree to the processing of personal data (GDPR)",
    place: "Place order", cont: "Continue shopping", empty: "Your cart is empty!", done: "Demo order recorded (not sent to the real system).",
    cutoff: "The order deadline has passed, please choose another delivery date!",
  },
  cs: {
    title: "Obsah košíku", update: "Aktualizovat", csv: "Objednávka z CSV", note: "Poznámka:", note1: "- Před odesláním objednávky zkontrolujte množství a ceny!",
    note2: "- Níže je předpokládané datum doručení. O změně vás budeme informovat SMS, zkontrolujte telefon v doručovací adrese.",
    code: "Kód", min: "Min. odběr", stock: "Skladem", perCase: "Ks/krt", del: "Smazat",
    minWarn: "Minimální hodnota objednávky je {min}, přidejte ještě: {need}", freeShip: "Nakupte ještě za {need} a máte dopravu zdarma.",
    billing: "Fakturační adresa", shipping: "Doručovací adresa", recipient: "Příjemce", phone: "Telefon", address: "Adresa",
    shipFor: "Doprava pro", weight: "Hmotnost", deliver: "Rozvoz", pickup: "Osobní odběr — Zdarma", pickupDisc: "Sleva 2 %", free: "Zdarma",
    summary: "Souhrn", items: "Počet položek", goods: "Zboží", shipCost: "Doprava", discount: "Sleva za odběr", total: "Celkem",
    invoice: "Faktura", dnote: "Dodací list", comment: "Poznámka k objednávce", terms: "Souhlasím s obchodními podmínkami", gdpr: "Souhlasím se zpracováním osobních údajů (GDPR)",
    place: "Objednat", cont: "Pokračovat v nákupu", empty: "Váš košík je prázdný!", done: "Demo objednávka zaznamenána (neodeslána do skutečného systému).",
    cutoff: "Termín pro objednávku vypršel, zvolte jiné datum doručení!",
  },
};

export default function Checkout({ lang, currency, user }: { lang: Lang; currency: Currency; user: string }) {
  const l = T[lang];
  const { cart, setQty, date, setDate } = useStore();
  const items = useCartProducts();
  const [mode, setMode] = useState<Record<string, "deliver" | "pickup">>({});
  const [done, setDone] = useState(false);
  const fmt = (n: number) => formatPrice(n, currency, lang);

  if (done) return <div className="empty-box" style={{ color: "var(--green)" }}>{l.done}</div>;
  if (!items.length) {
    return (
      <>
        <div className="empty-box">{l.empty}</div>
        <div className="form-bar" style={{ marginBottom: 40 }}><Link href="/" className="btn btn-dark">{l.cont}</Link></div>
      </>
    );
  }
  const groups = new Map<string, CardData[]>();
  items.forEach((p) => {
    const g = p.offer?.group ?? "TDE Dry";
    groups.set(g, [...(groups.get(g) ?? []), p]);
  });
  const line = (p: CardData) => {
    const q = cart[p.id] ?? 0;
    const o = p.offer!;
    const unit = q >= o.tierQty ? o.tierPrice : o.price;
    return { q, unit, sum: unit * q };
  };
  let goods = 0, ship = 0, disc = 0, count = 0;
  const gstats = [...groups.entries()].map(([g, ps]) => {
    const sum = ps.reduce((a, p) => a + line(p).sum, 0);
    const weight = ps.reduce((a, p) => a + (p.offer?.weight ?? 0) * line(p).q, 0);
    const m = mode[g] ?? "deliver";
    const fee = m === "pickup" || sum >= FREE_SHIPPING ? 0 : DELIVERY_FEE;
    goods += sum; ship += fee; count += ps.reduce((a, p) => a + line(p).q, 0);
    if (m === "pickup") disc += sum * PICKUP_DISCOUNT;
    return { g, ps, sum, weight, m, fee };
  });
  const total = goods + ship - disc;
  const below = goods < MIN_ORDER;
  const passed = cutoffPassed(date);

  return (
    <form className="checkout" onSubmit={(e) => { e.preventDefault(); Object.keys(cart).forEach((id) => setQty(Number(id), 0)); setDone(true); }}>
      <div className="co-left">
        <div className="co-head">
          <h1 className="page-title" style={{ margin: 0 }}>{l.title}</h1>
          <button type="button" className="btn btn-light btn-sm" onClick={() => location.reload()}>⟳ {l.update}</button>
          <Link href="/csv-order.html" className="btn btn-light btn-sm">⇪ {l.csv}</Link>
        </div>
        <div className="co-note">{l.note}<br />{l.note1}<br /><span className="red">{l.note2}</span></div>
        {gstats.map(({ g, ps, sum }) => (
          <div className="co-group" key={g}>
            <div className="co-ghead">
              <b>▤ {g}</b>
              <DateBox value={date} onChange={setDate} />
              {passed && <span className="red">{l.cutoff}</span>}
              <span className="chev">⌃</span>
            </div>
            {ps.map((p) => {
              const { q, unit, sum: s } = line(p);
              const o = p.offer!;
              return (
                <div className="co-row" key={p.id}>
                  <button type="button" className="x" onClick={() => setQty(p.id, 0)} aria-label={l.del}>⊗</button>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.img} alt="" />
                  <div className="nm">
                    <Link href={`/${p.slug}.html`}>{p.name}</Link>
                    <small>{l.code}: {o.ean.slice(-7)} | {l.min}: {o.minQty} ks | {l.stock}: {o.stock >= 100 ? ">100" : o.stock} ks | {o.caseQty} {l.perCase}</small>
                  </div>
                  <div className="qty" style={{ width: 110 }}>
                    <button type="button" onClick={() => setQty(p.id, q - 1)}>−</button>
                    <input value={q} onChange={(e) => setQty(p.id, parseInt(e.target.value) || 0)} />
                    <button type="button" onClick={() => setQty(p.id, Math.min(o.stock, q + 1))}>+</button>
                  </div>
                  <span className="unit">× {fmt(unit)}</span>
                  <b className="sum">{fmt(s)}</b>
                </div>
              );
            })}
            <div className="co-gfoot">
              <button type="button" className="link" onClick={() => ps.forEach((p) => setQty(p.id, 0))}>🗑 {l.del}</button>
              <div className="warns">
                {below && <div className="red" dangerouslySetInnerHTML={{ __html: l.minWarn.replace("{min}", `<b>${fmt(MIN_ORDER)}</b>`).replace("{need}", `<b>${fmt(MIN_ORDER - goods)}</b>`) }} />}
                {sum < FREE_SHIPPING && <div className="green" dangerouslySetInnerHTML={{ __html: "⛟ " + l.freeShip.replace("{need}", `<b>${fmt(FREE_SHIPPING - sum)}</b>`) }} />}
              </div>
              <span className="gcart">🛒<i>{ps.length}</i></span>
              <b className="green">{fmt(sum)}</b>
            </div>
          </div>
        ))}
      </div>
      <aside className="co-right">
        <div className="co-box">
          <h3>{l.billing}</h3>
          <dl><dt>{l.recipient}:</dt><dd>{user}</dd><dt>IČO:</dt><dd>—</dd><dt>DIČ:</dt><dd></dd><dt>{l.address}:</dt><dd>(demo)</dd></dl>
          <hr />
          <h3>{l.shipping}</h3>
          <dl><dt>{l.recipient}:</dt><dd>{user}</dd><dt>{l.phone}:</dt><dd>—</dd><dt>{l.address}:</dt><dd>(demo)</dd></dl>
        </div>
        {gstats.map(({ g, weight, m, sum }) => (
          <div className="co-box co-ship" key={g}>
            <div className="hd"><span>{l.shipFor} ▤ {g}</span><span className="red">{l.weight}: {weight.toFixed(2)} Kg</span></div>
            <div className="opts">
              <label className={m === "deliver" ? "on" : ""}>
                <input type="radio" name={`ship-${g}`} checked={m === "deliver"} onChange={() => setMode({ ...mode, [g]: "deliver" })} />
                {l.deliver} — {sum >= FREE_SHIPPING ? l.free : fmt(DELIVERY_FEE)}
              </label>
              <label className={m === "pickup" ? "on" : ""}>
                <input type="radio" name={`ship-${g}`} checked={m === "pickup"} onChange={() => setMode({ ...mode, [g]: "pickup" })} />
                {l.pickup}<br /><b className="red">{l.pickupDisc} = {fmt(sum * PICKUP_DISCOUNT)}</b>
              </label>
            </div>
          </div>
        ))}
        <div className="co-box">
        <h3 className="up">{l.summary}</h3>
        <dl className="sum">
          <dt>{l.items}</dt><dd>{count}</dd>
          <dt>{l.goods}</dt><dd>{fmt(goods)}</dd>
          <dt>{l.shipCost}</dt><dd>{ship ? fmt(ship) : l.free}</dd>
          {disc > 0 && <><dt>{l.discount}</dt><dd className="red">−{fmt(disc)}</dd></>}
          <dt className="tot">{l.total}</dt><dd className="tot">{fmt(total)}</dd>
        </dl>
        <div className="co-radios">
          <label><input type="radio" name="doc" defaultChecked /> {l.invoice}</label>
          <label><input type="radio" name="doc" /> {l.dnote}</label>
        </div>
        <textarea placeholder={l.comment} rows={3} />
        <label className="check"><input type="checkbox" required /> {l.terms}</label>
        <label className="check"><input type="checkbox" required /> {l.gdpr}</label>
        <button className="btn btn-primary" style={{ width: "100%", marginTop: 12 }} disabled={below || passed}>{l.place}</button>
        <Link href="/" className="btn btn-light" style={{ width: "100%", marginTop: 8 }}>{l.cont}</Link>
        </div>
      </aside>
    </form>
  );
}
