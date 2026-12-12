"use client";
import { useState } from "react";

export function ZoomImage({ small, large, alt }: { small: string; large: string; alt: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="main" src={small} alt={alt} onClick={() => setOpen(true)} />
      {open && (
        <div className="zoom" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={large} alt={alt} />
        </div>
      )}
    </>
  );
}

export function Tabs({ tabs }: { tabs: { title: string; html?: string; node?: React.ReactNode }[] }) {
  const [i, setI] = useState(0);
  return (
    <>
      <div className="tabs">
        {tabs.map((t, k) => (
          <button key={k} className={k === i ? "active" : ""} onClick={() => setI(k)}>{t.title}</button>
        ))}
      </div>
      <div className="tab-body">
        {tabs[i].node}
        {tabs[i].html && <div className="wysiwyg" dangerouslySetInnerHTML={{ __html: tabs[i].html! }} />}
      </div>
    </>
  );
}
