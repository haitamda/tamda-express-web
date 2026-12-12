"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setCookie } from "./Store";

type L = Record<string, string>;
export function LoginForm({ l, returnUrl }: { l: L; returnUrl: string }) {
  const r = useRouter();
  const [email, setEmail] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // DEMO ONLY: real authentication is implemented in step 3 (backend)
        setCookie("tde_demo_user", email, 1);
        r.push(returnUrl || "/");
        r.refresh();
      }}
    >
      <div className="field">
        <label>{l.email}<span style={{ marginRight: "auto" }}><span className="req">*</span></span></label>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
      </div>
      <div className="field">
        <label>
          <span>{l.password}<span className="req">*</span></span>
          <Link href="/recover-password.html">{l.forgot}</Link>
        </label>
        <input type="password" required />
      </div>
      <div className="form-bar">
        <button className="btn btn-dark" type="submit">{l.signIn}</button>
        <label className="check"><input type="checkbox" /> {l.remember}</label>
      </div>
    </form>
  );
}

export function RegisterForm({ l, fields }: { l: L; fields: { name: string; label: string; type?: string; req?: boolean }[][] }) {
  const [done, setDone] = useState(false);
  if (done) return <div className="notice">{l.done}</div>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      {fields.map((grp, k) => (
        <div key={k} style={{ display: "grid", gridTemplateColumns: `repeat(${grp.length}, 1fr)`, gap: 20 }}>
          {grp.map((f) => (
            <div className="field" key={f.name}>
              <label><span>{f.label}{f.req && <span className="req">*</span>}</span></label>
              <input name={f.name} type={f.type ?? "text"} required={f.req} />
            </div>
          ))}
        </div>
      ))}
      <label className="check" style={{ margin: "10px 0" }}><input type="checkbox" required /> {l.terms}</label>
      <div className="form-bar">
        <button className="btn btn-primary" type="submit">{l.register}</button>
      </div>
    </form>
  );
}
