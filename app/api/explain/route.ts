// /api/explain — plain-English breakdown of a single child meme.
//
// Why this exists: the cypherpunk UI is fun but opaque. Users want to know
// EXACTLY which parent gave the child what, why the survival score landed where
// it did, and what the mutations changed. This endpoint translates the genome
// into a 5-bullet, no-jargon answer.
//
// Uses Venice qwen3-235b — strong at both Chinese-cypherpunk vibes AND
// plain-English explanation. Falls back to a deterministic local writer if the
// model is unreachable.

import { NextRequest, NextResponse } from "next/server";
import type { ChildMeme } from "@/lib/dna";
import type { Token } from "@/lib/tokens";
import { veniceJSON } from "@/lib/venice";

export const runtime = "nodejs";

type ExplainRow = {
  inheritedFromA: string[];   // 1-3 short bullets
  inheritedFromB: string[];   // 1-3 short bullets
  mutations: string[];        // 0-3 short bullets — novel traits
  whyName: string;            // one sentence
  whySurvival: string;        // one sentence with concrete numbers
  riskFlags: string[];        // 0-3 honest risk callouts
};

export async function POST(req: NextRequest) {
  const { child, parentA, parentB } = (await req.json()) as {
    child: ChildMeme;
    parentA: Token;
    parentB: Token;
  };

  if (!child || !parentA || !parentB) {
    return NextResponse.json({ error: "child + parentA + parentB required" }, { status: 400 });
  }

  // Bucket genes by origin so the LLM has clean material to work with
  const fromA = child.dna.genes.filter((g) => g.origin === parentA.id);
  const fromB = child.dna.genes.filter((g) => g.origin === parentB.id);
  const mutated = child.dna.genes.filter((g) => g.origin === "mutation");

  const sys = `You are a meme genetics analyst writing for a Web3-native audience.
Voice: clear, terse, no jargon, no purple prose, no emojis, no hashtags.
Audience: a smart trader who has 30 seconds. They want to understand WHY this
child meme has the traits it has, in plain English, with concrete references to
parent data.

Hard rules:
- Reference parent SYMBOLS by their ticker (e.g. "$PEPE", "$MEMES").
- Quote NUMBERS from the parent data when explaining survival score.
- Each bullet ≤ 14 words. No filler. No "ah, the…", no "behold".
- "mutations" only contain genes that did NOT come from either parent — list the
  actual trait values, not abstract descriptions.
- "riskFlags" must be honest — if the child has obvious weaknesses (low parent
  liquidity, mismatched community tags, extreme mutation count) say so.
- Output STRICT JSON only. No prose around it.`;

  const user = `CHILD ${child.name} ($${child.symbol}, sigil ${child.sigil})
survival_score: ${child.survival}%
parents: $${parentA.symbol} × $${parentB.symbol}

PARENT A: $${parentA.symbol} "${parentA.name}"
- mcap $${fmt(parentA.mcap)} · vol24 $${fmt(parentA.volume24h)}
- degen ${parentA.genes.community.degenScore}/100 · half-life ${parentA.genes.timing.halfLifeH}h · peak ${parentA.genes.timing.peakHour}:00 UTC
- community: ${parentA.genes.community.chaininess.join(", ")}

PARENT B: $${parentB.symbol} "${parentB.name}"
- mcap $${fmt(parentB.mcap)} · vol24 $${fmt(parentB.volume24h)}
- degen ${parentB.genes.community.degenScore}/100 · half-life ${parentB.genes.timing.halfLifeH}h · peak ${parentB.genes.timing.peakHour}:00 UTC
- community: ${parentB.genes.community.chaininess.join(", ")}

CHILD GENES (locus:value:origin):
inherited-from-A:
${fromA.map((g) => `  ${g.locus} ${g.label}=${g.value}`).join("\n") || "  (none)"}
inherited-from-B:
${fromB.map((g) => `  ${g.locus} ${g.label}=${g.value}`).join("\n") || "  (none)"}
mutated (novel):
${mutated.map((g) => `  ${g.locus} ${g.label}=${g.value}`).join("\n") || "  (none)"}

Return JSON exactly:
{
  "inheritedFromA": ["bullet ≤14 words", ...],
  "inheritedFromB": ["bullet ≤14 words", ...],
  "mutations": ["bullet ≤14 words naming the actual trait", ...],
  "whyName": "one sentence connecting name+sigil to inherited traits",
  "whySurvival": "one sentence with at least one concrete number from parent data",
  "riskFlags": ["honest risk ≤14 words", ...]
}`;

  const llm = await veniceJSON<ExplainRow>(
    [
      { role: "system", content: sys },
      { role: "user", content: user }
    ],
    { temperature: 0.6, max_tokens: 800 }
  );

  if (llm) {
    return NextResponse.json({ explain: llm, source: "qwen3-235b" });
  }
  // deterministic fallback so the UI never sees an empty panel
  return NextResponse.json({ explain: deterministicExplain(child, parentA, parentB, fromA, fromB, mutated), source: "fallback" });
}

function fmt(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return Math.round(n).toString();
}

function deterministicExplain(
  c: ChildMeme,
  a: Token,
  b: Token,
  fromA: ChildMeme["dna"]["genes"],
  fromB: ChildMeme["dna"]["genes"],
  mutated: ChildMeme["dna"]["genes"]
): ExplainRow {
  return {
    inheritedFromA: fromA.slice(0, 3).map((g) => `${g.label}: ${g.value}`),
    inheritedFromB: fromB.slice(0, 3).map((g) => `${g.label}: ${g.value}`),
    mutations: mutated.slice(0, 3).map((g) => `${g.label}: ${g.value}`),
    whyName: `${c.name} — sigil ${c.sigil} chosen from inherited gene pool.`,
    whySurvival: `${c.survival}% — average degen ${Math.round((a.genes.community.degenScore + b.genes.community.degenScore) / 2)}/100, max half-life ${Math.max(a.genes.timing.halfLifeH, b.genes.timing.halfLifeH)}h.`,
    riskFlags: mutated.length >= 3 ? [`${mutated.length} mutated genes — high novelty, fragile`] : []
  };
}
