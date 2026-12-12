import { NextRequest, NextResponse } from "next/server";
import { demoOffer, products } from "@/lib/catalog";

let index: Map<string, number> | null = null;
export async function POST(req: NextRequest) {
  const eans: string[] = await req.json();
  if (!index) index = new Map(products.map((p) => [demoOffer(p).ean, p.id]));
  return NextResponse.json(eans.slice(0, 2000).map((e) => ({ ean: e, id: index!.get(e.trim()) })).filter((x) => x.id));
}
