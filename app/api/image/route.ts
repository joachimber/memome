import { NextRequest, NextResponse } from "next/server";
import { veniceImage } from "@/lib/venice";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ url: null, error: "missing prompt" }, { status: 400 });
    }
    const url = await veniceImage(prompt, { width: 768, height: 768 });
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ url: null }, { status: 200 });
  }
}
