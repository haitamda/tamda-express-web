"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { setCookie } from "./Store";

export default function CookieBar({ text, more, ok }: { text: string; more: string; ok: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShow(!document.cookie.includes("tde_consent=1"));
  }, []);
  if (!show) return null;
  return (
    <div className="cookie">
      <div dangerouslySetInnerHTML={{ __html: text }} />
      <div className="acts">
        <Link href="/quyen-rieng-tu.html">{more}</Link>
        <button onClick={() => { setCookie("tde_consent", "1"); setShow(false); }}>{ok}</button>
      </div>
    </div>
  );
}
