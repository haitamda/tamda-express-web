"use client";
import { useState } from "react";
export default function Newsletter({ label }: { label: string }) {
  const [done, setDone] = useState(false);
  return (
    <form className="nl-form" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      <input type="email" required placeholder="Email" disabled={done} />
      <button className="btn btn-primary" type="submit" disabled={done}>{done ? "✓" : label}</button>
    </form>
  );
}
