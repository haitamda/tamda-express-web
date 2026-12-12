"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IcBack } from "./icons";

export default function Breadcrumbs({ items }: { items: { href?: string; name: string }[] }) {
  const r = useRouter();
  return (
    <div className="breadcrumbs">
      <button className="back" onClick={() => r.back()} aria-label="back"><IcBack width={20} height={12} /></button>
      {items.map((it, k) => (
        <span key={k} style={{ display: "contents" }}>
          {k > 0 && <span className="slash">/</span>}
          {it.href ? <Link href={it.href}>{it.name}</Link> : <span>{it.name}</span>}
        </span>
      ))}
    </div>
  );
}
