import { NextRequest, NextResponse } from "next/server";
import { getToken } from "@/lib/tokens";
import { getLiveToken } from "@/lib/fourmeme";
import { breed } from "@/lib/dna";
import { veniceJSON } from "@/lib/venice";

export const runtime = "nodejs";

type LLMChild = { name: string; symbol: string; sigil?: string; lore: string; tagline?: string };
type LLMOut = { children: LLMChild[] };

export async function POST(req: NextRequest) {
  const { a, b, seed, mutationRate } = await req.json();
  // live tokens first (real BSC pairs); fall back to mock catalog
  const [ta, tb] = await Promise.all([
    getLiveToken(a).then((t) => t ?? getToken(a)),
    getLiveToken(b).then((t) => t ?? getToken(b))
  ]);
  if (!ta || !tb) {
    return NextResponse.json({ error: "unknown parent" }, { status: 400 });
  }

  const children = breed(ta, tb, { baseSeed: seed ?? Date.now(), mutationRate: mutationRate ?? 0.22 });

  // Single LLM call to name + write lore for all 3 children. Saves credits.
  const sys = `You are a memetic geneticist for a Chinese-cypherpunk meme token lab on BSC.
Output: STRICT JSON only — no prose, no markdown.
Voice: terse, punchy, web3-native. No emojis. No hashtags. No purple prose. No "ah, the…", no "behold".
Naming rules:
- Names must read like REAL meme tokens, not portmanteau slop. NEVER concatenate parent name halves directly (no "Pepechrom", "Hanziluli").
- 1–3 short words MAX. English ok, romanized Mandarin ok, single hanzi ok if it earns it.
- Symbol: 3–6 ALL-CAPS letters, no parent prefix copying.
- Sigil: ONE Chinese character that thematically fits the child (e.g. 焰 for fire, 鬼 for ghost, 福 for luck, 雷 for thunder, 玄 for mystery). Avoid reusing parent sigils unless meaning fits.`;

  const dnaSummary = (id: string) =>
    children.find((c) => c.id === id)?.dna.genes
      .map((g) => `${g.locus}:${g.value}${g.origin === "mutation" ? "*" : ""}`)
      .join(" | ");

  const user = `PARENT_A: $${ta.symbol} "${ta.name}" — ${ta.blurb}. sigil ${ta.sigil}.
PARENT_B: $${tb.symbol} "${tb.name}" — ${tb.blurb}. sigil ${tb.sigil}.

Three children to name + lore. Each row gives child id, then its raw genome (* = mutated):
${children.map((c) => `[${c.id}] ${dnaSummary(c.id)}`).join("\n")}

Return JSON:
{
  "children": [
    { "id": "<echo id>", "name": "<1-3 words>", "symbol": "<3-6 caps>", "sigil": "<1 hanzi>", "lore": "<2 sentences, ≤180 chars total>", "tagline": "<≤60 chars>" }
  ]
}`;

  const llm = await veniceJSON<{ children: (LLMChild & { id: string })[] }>(
    [
      { role: "system", content: sys },
      { role: "user", content: user }
    ],
    { temperature: 0.95, max_tokens: 800 }
  );

  const enriched = children.map((c) => {
    const llmRow = llm?.children?.find((x) => x.id === c.id);
    if (!llmRow) return c;
    return {
      ...c,
      name: llmRow.name?.trim() || c.name,
      symbol: (llmRow.symbol || c.symbol).replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 6) || c.symbol,
      sigil: (llmRow.sigil || c.sigil).slice(0, 1) || c.sigil,
      lore: llmRow.lore?.trim() || c.lore,
      tagline: llmRow.tagline?.trim() || ""
    };
  });

  return NextResponse.json({ children: enriched });
}
