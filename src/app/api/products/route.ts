import { NextRequest, NextResponse } from "next/server";
import { idsToProducts } from "@/lib/catalog";
import { toCards } from "@/lib/cards";
import { getSession } from "@/lib/session";

export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get("ids") ?? "").split(",").map(Number).filter(Boolean);
  const s = await getSession();
  return NextResponse.json(toCards(idsToProducts(ids), s));
}
