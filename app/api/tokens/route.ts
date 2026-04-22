import { NextResponse } from "next/server";
import { fetchLiveTokens } from "@/lib/fourmeme";

export const runtime = "nodejs";
// our own cache lives in fourmeme.ts; don't let Next pin a stale response
export const dynamic = "force-dynamic";

export async function GET() {
  const tokens = await fetchLiveTokens();
  return NextResponse.json({ tokens, source: "dexscreener+bsc" });
}
