import { NextRequest, NextResponse } from "next/server";
import { page, Source } from "@/lib/listing";
import { getSession } from "@/lib/session";

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const kind = p.get("kind") as Source["kind"];
  if (!["cat", "special", "brand", "search"].includes(kind)) return NextResponse.json({ items: [], total: 0 }, { status: 400 });
  const s = await getSession();
  const on = (k: string) => p.get(k) === "1";
  const res = page(
    { kind, key: p.get("key") ?? "" },
    {
      sort: p.get("sort") ?? "product-asc",
      disc: on("disc"), isNew: on("new"), letak: on("letak"), bought: on("bought"),
      wish: p.get("wish") !== null ? (p.get("wish") ?? "").split(",").filter(Boolean).map(Number) : undefined,
      brand: p.get("brand") || undefined, volume: p.get("volume") || undefined,
    },
    Math.max(0, Number(p.get("offset") ?? 0)),
    s,
  );
  return NextResponse.json(res);
}
