"use client";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { useStore } from "./Store";

const P = {
  vi: { email: "Email", pass: "Mật khẩu", pass2: "Xác nhận mật khẩu", name: "Họ và tên", phone: "Điện thoại", company: "Tên công ty (hoặc người đứng Živnost)", ico: "IČO", dic: "DIČ", addr: "Địa chỉ", zip: "Mã bưu điện", city: "Thành phố", country: "Quốc gia", gdpr: "Tôi đồng ý với việc xử lý dữ liệu cá nhân (GDPR)", save: "Lưu", reset: "Làm lại", saved: "Đã lưu (demo)." },
  en: { email: "Email", pass: "Password", pass2: "Confirm password", name: "Full name", phone: "Phone", company: "Company name (or sole trader)", ico: "Company ID (IČO)", dic: "VAT ID (DIČ)", addr: "Address", zip: "ZIP", city: "City", country: "Country", gdpr: "I agree to the processing of personal data (GDPR)", save: "Save", reset: "Reset", saved: "Saved (demo)." },
  cs: { email: "Email", pass: "Heslo", pass2: "Potvrzení hesla", name: "Jméno a příjmení", phone: "Telefon", company: "Název firmy (nebo živnostník)", ico: "IČO", dic: "DIČ", addr: "Adresa", zip: "PSČ", city: "Město", country: "Země", gdpr: "Souhlasím se zpracováním osobních údajů (GDPR)", save: "Uložit", reset: "Obnovit", saved: "Uloženo (demo)." },
};

export function ProfileForm({ lang, email }: { lang: Lang; email: string }) {
  const l = P[lang];
  const [saved, setSaved] = useState(false);
  const f = (name: string, label: string, type = "text", def = "", req = false) => (
    <div className="field" key={name}>
      <label><span>{label}{req && <span className="req">*</span>}</span></label>
      <input name={name} type={type} defaultValue={def} required={req} />
    </div>
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSaved(true); }} onReset={() => setSaved(false)} style={{ maxWidth: 640 }}>
      {saved && <div className="notice">{l.saved}</div>}
      {f("email", l.email, "email", email, true)}
      <div className="two">{f("pass", l.pass, "password")}{f("pass2", l.pass2, "password")}</div>
      <div className="two">{f("name", l.name, "text", "", true)}{f("phone", l.phone, "tel", "", true)}</div>
      {f("company", l.company, "text", "", true)}
      <div className="two">{f("ico", l.ico, "text", "", true)}{f("dic", l.dic)}</div>
      {f("addr", l.addr, "text", "", true)}
      <div className="two">{f("zip", l.zip, "text", "", true)}{f("city", l.city, "text", "", true)}</div>
      <div className="field"><label>{l.country}</label><select name="country" defaultValue="CZ"><option value="CZ">Česká republika</option><option value="SK">Slovensko</option><option value="DE">Deutschland</option></select></div>
      <label className="check" style={{ margin: "10px 0" }}><input type="checkbox" required /> {l.gdpr}</label>
      <div className="form-bar"><button className="btn btn-primary" type="submit">{l.save}</button><button className="btn btn-light" type="reset">{l.reset}</button></div>
    </form>
  );
}

const C = {
  vi: { s1: "1. Tải file CSV", s2: "2. Xác nhận", drop: "Kéo thả file CSV vào đây hoặc bấm để chọn", check: "Tải lên & Kiểm tra", help: "File CSV cần các cột bắt buộc: ean và số lượng. Ví dụ tiêu đề: EAN;Quantity;Product Name", rows: "Đã đọc {n} dòng. Bấm Xác nhận để thêm vào giỏ (demo: chỉ khớp sản phẩm có sẵn trong dữ liệu mẫu).", confirm: "Xác nhận", added: "Đã thêm {n} sản phẩm vào giỏ." },
  en: { s1: "1. Upload CSV file", s2: "2. Confirm", drop: "Drop a CSV file here or click to choose", check: "Upload & Check", help: "Required columns: ean and quantity. Example header: EAN;Quantity;Product Name", rows: "Read {n} rows. Click Confirm to add them to the cart (demo: only products in the sample data match).", confirm: "Confirm", added: "Added {n} products to the cart." },
  cs: { s1: "1. Nahrát CSV soubor", s2: "2. Potvrzení", drop: "Přetáhněte CSV soubor sem nebo klikněte pro výběr", check: "Nahrát a zkontrolovat", help: "Povinné sloupce: ean a množství. Příklad hlavičky: EAN;Quantity;Product Name", rows: "Načteno {n} řádků. Klikněte na Potvrdit pro přidání do košíku (demo).", confirm: "Potvrdit", added: "Do košíku přidáno {n} produktů." },
};

export function CsvUpload({ lang }: { lang: Lang }) {
  const l = C[lang];
  const { add } = useStore();
  const [rows, setRows] = useState<{ ean: string; qty: number }[] | null>(null);
  const [msg, setMsg] = useState("");
  async function read(file: File) {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    const sep = lines[0]?.includes(";") ? ";" : ",";
    const head = lines[0].toLowerCase().split(sep);
    const ei = head.findIndex((h) => h.includes("ean")), qi = head.findIndex((h) => h.includes("quant") || h.includes("množ") || h.includes("số lượng"));
    setRows(lines.slice(1).map((ln) => { const c = ln.split(sep); return { ean: (c[ei] ?? "").trim(), qty: parseInt(c[qi] ?? "0") || 0 }; }).filter((r) => r.ean && r.qty));
  }
  async function confirm() {
    if (!rows) return;
    const res: { ean: string; id: number }[] = await fetch("/api/ean", { method: "POST", body: JSON.stringify(rows.map((r) => r.ean)) }).then((r) => r.json());
    let n = 0;
    res.forEach((m) => { const r = rows.find((x) => x.ean === m.ean); if (r) { add(m.id, r.qty); n++; } });
    setMsg(l.added.replace("{n}", String(n)));
  }
  return (
    <div className="csv">
      <div className="steps"><span className={!rows ? "on" : ""}>{l.s1}</span><span className={rows ? "on" : ""}>{l.s2}</span></div>
      <label className="drop">
        <input type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} />
        ⇪ {l.drop}
      </label>
      <p className="help">{l.help}</p>
      {rows && <div className="notice">{l.rows.replace("{n}", String(rows.length))}</div>}
      {rows && <button className="btn btn-primary" onClick={confirm}>{l.confirm}</button>}
      {!rows && <button className="btn btn-primary" disabled>{l.check}</button>}
      {msg && <div className="notice" style={{ marginTop: 10 }}>{msg}</div>}
    </div>
  );
}
