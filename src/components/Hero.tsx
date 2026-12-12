"use client";
import { useEffect, useState } from "react";

type Slide = { href: string; bg: string | null; title: string; titleStyle: string; descr: string };
function css(s: string): React.CSSProperties {
  const o: Record<string, string> = {};
  s.split(";").forEach((d) => {
    const [k, v] = d.split(":");
    if (k && v) o[k.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v.trim();
  });
  return o as React.CSSProperties;
}
export default function Hero({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((x) => (x + 1) % slides.length), 5000);
    return () => clearInterval(id);
  }, [paused, slides.length]);
  return (
    <div className="hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {slides.map((s, k) => (
        <a key={k} href={s.href} className={`hero-slide${k === i ? " active" : ""}`} style={{ backgroundImage: s.bg ? `url('${s.bg}')` : undefined }}>
          {(s.title || s.descr) && (
            <div className="hero-text">
              {s.title && <div className="t" style={css(s.titleStyle)}>{s.title}</div>}
              {s.descr && <div className="d" style={{ fontSize: 18 }} dangerouslySetInnerHTML={{ __html: s.descr }} />}
            </div>
          )}
        </a>
      ))}
      <button className="hero-arrow prev" onClick={() => setI((i - 1 + slides.length) % slides.length)} aria-label="prev">‹</button>
      <button className="hero-arrow next" onClick={() => setI((i + 1) % slides.length)} aria-label="next">›</button>
      <div className="hero-dots">
        {slides.map((_, k) => (
          <button key={k} className={k === i ? "active" : ""} onClick={() => setI(k)} aria-label={`slide ${k + 1}`} />
        ))}
      </div>
    </div>
  );
}
