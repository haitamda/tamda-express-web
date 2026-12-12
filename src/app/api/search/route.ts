import { NextRequest, NextResponse } from "next/server";
import { img, search } from "@/lib/catalog";

export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const hits = search(q).slice(0, 10).map((p) => ({ slug: p.slug, name: p.name, image: img(p.image, 60) }));
  return NextResponse.json(hits);
}
