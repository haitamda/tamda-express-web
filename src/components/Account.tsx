import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { WishlistView } from "./CartView";
import { CsvUpload, ProfileForm } from "./AccountClient";
import type { CardLabels } from "./ProductCard";

export const ACCOUNT_MENU: Record<string, Record<Lang, string>> = {
  dashboard: { vi: "Bảng điều khiển", en: "Dashboard", cs: "Přehled" },
  "profiles-update": { vi: "Thông tin tài khoản", en: "Profile details", cs: "Údaje o účtu" },
  "my-address": { vi: "Địa chỉ", en: "Addresses", cs: "Adresy" },
  "my-message": { vi: "Tin nhắn", en: "Messages", cs: "Zprávy" },
  order: { vi: "Đơn hàng", en: "Orders", cs: "Objednávky" },
  wishlist: { vi: "Danh sách Yêu thích", en: "Wishlist", cs: "Seznam přání" },
  "search-list": { vi: "Danh sách Tìm kiếm", en: "Search lists", cs: "Seznamy hledání" },
  purchased: { vi: "Sản phẩm đã mua", en: "Purchased products", cs: "Zakoupené produkty" },
};
export const EXTRA_PAGES: Record<string, Record<Lang, string>> = {
  "csv-order": { vi: "Đặt hàng từ CSV", en: "Order from CSV", cs: "Objednávka z CSV" },
  "deleted-carts": { vi: "Giỏ hàng đã xóa", en: "Deleted carts", cs: "Smazané košíky" },
};

const T = {
  vi: {
    period: "Khoảng thời gian", msgs: "Trao đổi thông tin", bought: "Đã mua", status: "Trạng thái đơn hàng", vendors: "Tất cả nhà cung cấp", newOrders: "Đơn hàng mới",
    id: "ID", message: "Tin nhắn", subject: "Chủ đề", date: "Ngày", noData: "Không có dữ liệu", addAddr: "Thêm địa chỉ mới", profileName: "Tên gợi nhớ",
    fullName: "Họ và tên", phone: "Điện thoại", address: "Địa chỉ", city: "Thành phố", zip: "Mã bưu điện", state: "Trạng thái", actions: "Thao tác", approved: "Đã duyệt", edit: "Chỉnh sửa",
    total: "Tổng cộng", search: "Tìm kiếm", customer: "Khách hàng", deliveryDate: "Ngày giao", shipping: "Vận chuyển", vendor: "Nhà cung cấp", invoice: "Hoá đơn",
    newList: "Tạo danh sách mới", list: "Danh sách", keyword: "Từ khóa", time: "Thời gian", deleted: "Khôi phục lại giỏ hàng đã xóa gần đây chỉ với một lần bấm.",
    wishEmpty: "Danh sách yêu thích trống", purchasedEmpty: "Chưa có sản phẩm đã mua", demo: "Dữ liệu tài khoản sẽ có khi nối backend (bước 3).",
  },
  en: {
    period: "Period", msgs: "Communication", bought: "Purchased", status: "Order statuses", vendors: "All vendors", newOrders: "New orders",
    id: "ID", message: "Message", subject: "Subject", date: "Date", noData: "No data", addAddr: "Add new address", profileName: "Profile name",
    fullName: "Full name", phone: "Phone", address: "Address", city: "City", zip: "ZIP", state: "Status", actions: "Actions", approved: "Approved", edit: "Edit",
    total: "Total", search: "Search", customer: "Customer", deliveryDate: "Delivery date", shipping: "Shipping", vendor: "Vendor", invoice: "Invoice",
    newList: "Create new list", list: "List", keyword: "Keyword", time: "Time", deleted: "Restore recently deleted carts with one click.",
    wishEmpty: "Your wishlist is empty", purchasedEmpty: "No purchased products yet", demo: "Account data will appear once the backend is connected (step 3).",
  },
  cs: {
    period: "Období", msgs: "Komunikace", bought: "Nakoupeno", status: "Stavy objednávek", vendors: "Všichni dodavatelé", newOrders: "Nové objednávky",
    id: "ID", message: "Zpráva", subject: "Předmět", date: "Datum", noData: "Žádná data", addAddr: "Přidat novou adresu", profileName: "Název profilu",
    fullName: "Jméno a příjmení", phone: "Telefon", address: "Adresa", city: "Město", zip: "PSČ", state: "Stav", actions: "Akce", approved: "Schváleno", edit: "Upravit",
    total: "Celkem", search: "Hledat", customer: "Zákazník", deliveryDate: "Datum doručení", shipping: "Doprava", vendor: "Dodavatel", invoice: "Faktura",
    newList: "Vytvořit nový seznam", list: "Seznam", keyword: "Klíčové slovo", time: "Čas", deleted: "Obnovte nedávno smazané košíky jedním kliknutím.",
    wishEmpty: "Seznam přání je prázdný", purchasedEmpty: "Zatím žádné zakoupené produkty", demo: "Údaje účtu se zobrazí po připojení backendu (krok 3).",
  },
};
const PERIODS: Record<Lang, string[]> = {
  vi: ["Tất cả", "Hôm nay", "Tuần này", "Tháng này", "Năm nay", "Hôm qua", "Tuần trước", "Tháng trước", "Năm trước", "24 giờ qua"],
  en: ["All", "Today", "This week", "This month", "This year", "Yesterday", "Previous week", "Previous month", "Previous year", "Last 24 hours"],
  cs: ["Vše", "Dnes", "Tento týden", "Tento měsíc", "Tento rok", "Včera", "Minulý týden", "Minulý měsíc", "Minulý rok", "Posledních 24 hodin"],
};
const STATUSES = ["Chưa xác nhận", "Pre-order", "Đang đi giao", "Đã nhận đơn", "Sẽ đặt thêm", "Chưa liên lạc được", "Chưa chuẩn bị", "Đang chuẩn bị", "Đã chuẩn bị xong", "Đã thanh toán", "Đã giao", "Failed", "Declined", "Backordered", "Đã hủy", "Chưa gửi xong"];

function Table({ cols, empty }: { cols: string[]; empty: string }) {
  return (
    <table className="cart-table acc-table">
      <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
      <tbody><tr><td colSpan={cols.length} style={{ textAlign: "center", color: "var(--text-2)", padding: 30 }}>{empty}</td></tr></tbody>
    </table>
  );
}

export function AccountBody({ slug, lang, user, labels }: { slug: string; lang: Lang; user: string; labels: CardLabels }) {
  const l = T[lang];
  switch (slug) {
    case "dashboard":
      return (
        <>
          <div className="acc-filter"><label>{l.period}</label><select>{PERIODS[lang].map((p) => <option key={p}>{p}</option>)}</select></div>
          <div className="dash-grid">
            <div className="dash-box wide"><h4>{l.msgs}</h4><Table cols={[l.id, l.message, l.subject, l.date]} empty={l.noData} /></div>
            <div className="dash-box"><h4>{l.bought}</h4><div className="big">0,00 Kč</div></div>
            <div className="dash-box"><h4>{l.status}</h4><p>{l.noData}</p></div>
            <div className="dash-box"><h4>{l.vendors}</h4><p>Tamda Express</p></div>
            <div className="dash-box"><h4>{l.newOrders}</h4><p>{l.noData}</p></div>
          </div>
        </>
      );
    case "profiles-update":
      return <ProfileForm lang={lang} email={user} />;
    case "my-address":
      return (
        <>
          <Table cols={[l.profileName, l.fullName, l.phone, l.address, l.city, l.zip, l.state, l.actions]} empty={l.demo} />
          <button className="btn btn-primary">+ {l.addAddr}</button>
        </>
      );
    case "my-message":
      return <Table cols={[l.id, l.message, l.subject, l.date]} empty={l.noData} />;
    case "order":
      return (
        <>
          <div className="acc-filter">
            <input placeholder={l.id} /><input placeholder={l.total} />
            <select>{PERIODS[lang].map((p) => <option key={p}>{p}</option>)}</select>
            <select><option>{l.state}</option>{STATUSES.map((p) => <option key={p}>{p}</option>)}</select>
            <button className="btn btn-dark btn-sm">{l.search}</button>
          </div>
          <Table cols={[l.id, l.state, l.customer, l.date, l.deliveryDate, l.shipping, l.vendor, l.invoice, l.total, l.actions]} empty={l.noData} />
        </>
      );
    case "wishlist":
      return <WishlistView l={{ empty: l.wishEmpty }} labels={labels} />;
    case "search-list":
      return (
        <>
          <button className="btn btn-primary" style={{ marginBottom: 14 }}>+ {l.newList}</button>
          <Table cols={[l.list, l.keyword, l.time, l.actions]} empty={l.noData} />
        </>
      );
    case "purchased":
      return <div className="empty-box">{l.purchasedEmpty}</div>;
    case "deleted-carts":
      return <><p>{l.deleted}</p><div className="empty-box">{l.noData}</div></>;
    case "csv-order":
      return <CsvUpload lang={lang} />;
  }
  return null;
}

export function AccountNav({ slug, lang }: { slug: string; lang: Lang }) {
  return (
    <ul className="account-nav">
      {Object.entries(ACCOUNT_MENU).map(([k, v]) => (
        <li key={k}><Link href={`/${k}.html`} className={k === slug ? "active" : ""}>{v[lang]}</Link></li>
      ))}
    </ul>
  );
}
