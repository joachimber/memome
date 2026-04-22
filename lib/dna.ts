import type { Token } from "./tokens";

export type Chromosome = "VIS" | "NAR" | "TIM" | "COM";

export type Gene = {
  chromosome: Chromosome;
  locus: string;     // short code like VIS-01
  label: string;     // human readable trait
  value: string;     // trait value
  dominance: number; // 0-1
  origin?: string;   // parent id (after crossover)
};

export type DNA = {
  id: string;
  genes: Gene[];
};

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export function extractDNA(t: Token): DNA {
  const seed = hash(t.id);
  const rand = mulberry(seed);
  const genes: Gene[] = [];

  t.genes.visual.forEach((v, i) =>
    genes.push({
      chromosome: "VIS",
      locus: `VIS-${String(i + 1).padStart(2, "0")}`,
      label: "visual",
      value: v,
      dominance: +(0.45 + rand() * 0.5).toFixed(2),
      origin: t.id
    })
  );
  t.genes.narrative.forEach((v, i) =>
    genes.push({
      chromosome: "NAR",
      locus: `NAR-${String(i + 1).padStart(2, "0")}`,
      label: "narrative",
      value: v,
      dominance: +(0.4 + rand() * 0.55).toFixed(2),
      origin: t.id
    })
  );

  genes.push({
    chromosome: "TIM",
    locus: "TIM-01",
    label: "peak hour",
    value: `${String(t.genes.timing.peakHour).padStart(2, "0")}:00 UTC`,
    dominance: +(0.3 + rand() * 0.6).toFixed(2),
    origin: t.id
  });
  genes.push({
    chromosome: "TIM",
    locus: "TIM-02",
    label: "half-life",
    value: `${t.genes.timing.halfLifeH}h`,
    dominance: +(0.3 + rand() * 0.6).toFixed(2),
    origin: t.id
  });

  t.genes.community.chaininess.forEach((v, i) =>
    genes.push({
      chromosome: "COM",
      locus: `COM-${String(i + 1).padStart(2, "0")}`,
      label: "community",
      value: v,
      dominance: +(0.35 + rand() * 0.55).toFixed(2),
      origin: t.id
    })
  );
  genes.push({
    chromosome: "COM",
    locus: "COM-DS",
    label: "degen score",
    value: `${t.genes.community.degenScore}/100`,
    dominance: +(t.genes.community.degenScore / 100).toFixed(2),
    origin: t.id
  });
  return { id: t.id, genes };
}

function mulberry(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Crossover: interleave parent genes, weighted by dominance. Produces a child DNA.
export function crossover(a: DNA, b: DNA, seed: number): DNA {
  const rand = mulberry(seed);
  const chromosomes: Chromosome[] = ["VIS", "NAR", "TIM", "COM"];
  const child: Gene[] = [];
  for (const chr of chromosomes) {
    const ga = a.genes.filter((g) => g.chromosome === chr);
    const gb = b.genes.filter((g) => g.chromosome === chr);
    const n = Math.max(ga.length, gb.length);
    for (let i = 0; i < n; i++) {
      const la = ga[i];
      const lb = gb[i];
      if (!la) { if (lb) child.push(lb); continue; }
      if (!lb) { child.push(la); continue; }
      // Dominance-weighted pick
      const pick = rand() < la.dominance / (la.dominance + lb.dominance) ? la : lb;
      child.push({ ...pick });
    }
  }
  return { id: `X-${seed.toString(36)}`, genes: child };
}

// Mutation: with given rate, replace trait values with synthesized permutations.
const MUTATION_POOL = {
  VIS: [
    "chrome-ink-splash", "pixel-seal-script", "neon-scroll", "fractal-calligraphy",
    "holo-shiba", "laser-qipao", "rainwater-vaporframe", "gold-leaf-glitch",
    "porcelain-crack-map", "volumetric-mist", "polygon-dumpling", "rave-firework"
  ],
  NAR: [
    "auntie-oracle", "cipher-jianbing", "midnight-bus-alpha", "cyberkarma loop",
    "LP-ancestors", "night-market-oracle", "subway-seer", "bagua-DAO",
    "wanghong prophecy", "fried-rice economics"
  ],
  TIM: ["03:14 UTC", "06:06 UTC", "08:08 UTC", "14:44 UTC", "22:22 UTC", "96h", "144h", "12h", "48h"],
  COM: [
    "tier-2 city diaspora", "bilibili cluster", "xiaohongshu moms", "douyin 4am",
    "CN-EN bilingual apes", "KOL burn squad", "ancestor rebate pool"
  ]
} as const;

export function mutate(dna: DNA, rate: number, seed: number): DNA {
  const rand = mulberry(seed ^ 0xa5a5a5a5);
  const mutated = dna.genes.map((g) => {
    if (rand() < rate) {
      const pool = MUTATION_POOL[g.chromosome];
      const v = pool[Math.floor(rand() * pool.length)];
      return { ...g, value: v, origin: "mutation", dominance: +(0.5 + rand() * 0.5).toFixed(2) };
    }
    return g;
  });
  return { id: dna.id + "-M", genes: mutated };
}

// Child meme synthesis. Uses DNA to compose name, sigil, lore and color.
export type ChildMeme = {
  id: string;
  name: string;
  symbol: string;
  sigil: string;
  hue: string;
  palette: [string, string, string];
  lore: string;
  tagline?: string;
  dna: DNA;
  survival: number;         // 0-100
  survivalReasons: string[];
  imagePrompt: string;
  parents: [string, string];
};

const SIGIL_POOL = ["龙", "喵", "鬼", "福", "囍", "财", "气", "禅", "梦", "玄", "焰", "雷", "星", "月", "影"];

function nameFromDNA(dna: DNA, seed: number): { name: string; symbol: string; sigil: string } {
  const rand = mulberry(seed);
  const vis = dna.genes.find((g) => g.chromosome === "VIS")?.value ?? "neon";
  const nar = dna.genes.find((g) => g.chromosome === "NAR")?.value ?? "ghost";
  const a = vis.split(/[- ]/)[0].slice(0, 4);
  const b = nar.split(/[- ]/)[0].slice(0, 4);
  const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
  const name = cap(a) + cap(b);
  const symbol = (a.slice(0, 2) + b.slice(0, 2)).toUpperCase();
  const sigil = SIGIL_POOL[Math.floor(rand() * SIGIL_POOL.length)];
  return { name, symbol, sigil };
}

function loreFromDNA(dna: DNA, parents: [string, string]): string {
  const vis = dna.genes.filter((g) => g.chromosome === "VIS").slice(0, 2).map((g) => g.value).join(" + ");
  const nar = dna.genes.filter((g) => g.chromosome === "NAR").slice(0, 2).map((g) => g.value).join(", ");
  const tim = dna.genes.find((g) => g.locus === "TIM-01")?.value ?? "04:20 UTC";
  const com = dna.genes.find((g) => g.chromosome === "COM")?.value ?? "anon holders";
  return `Spawned from ${parents[0]} × ${parents[1]} at ${tim}. Visual signature: ${vis}. Narrative fuel: ${nar}. Target cohort: ${com}.`;
}

function promptFromDNA(dna: DNA, hue: string): string {
  const vis = dna.genes.filter((g) => g.chromosome === "VIS").slice(0, 3).map((g) => g.value).join(", ");
  const nar = dna.genes.filter((g) => g.chromosome === "NAR").slice(0, 2).map((g) => g.value).join(", ");
  return `meme token mascot, ${vis}, mood: ${nar}, hero-framed, accent color ${hue}, black void background, thick rim light, shot on anamorphic lens, 35mm film grain, no text`;
}

function hueFromGenes(a: string, b: string): string {
  const mix = (x: string, y: string) => {
    const hx = parseInt(x.slice(1), 16);
    const hy = parseInt(y.slice(1), 16);
    const rx = (hx >> 16) & 255, gx = (hx >> 8) & 255, bx = hx & 255;
    const ry = (hy >> 16) & 255, gy = (hy >> 8) & 255, by = hy & 255;
    const r = Math.round((rx + ry) / 2);
    const g = Math.round((gx + gy) / 2);
    const bl = Math.round((bx + by) / 2);
    return "#" + [r, g, bl].map((n) => n.toString(16).padStart(2, "0")).join("");
  };
  return mix(a, b);
}

export function survivalScore(dna: DNA, a: Token, b: Token, seed: number): { score: number; reasons: string[] } {
  const rand = mulberry(seed);
  const degen = (a.genes.community.degenScore + b.genes.community.degenScore) / 2;
  const halflife = Math.max(a.genes.timing.halfLifeH, b.genes.timing.halfLifeH);
  const mutated = dna.genes.filter((g) => g.origin === "mutation").length;
  const mutationPenalty = Math.max(0, mutated - 2) * 4; // too wild = fragile
  const mcapSignal = Math.log10(Math.max(1, a.mcap) * Math.max(1, b.mcap)) * 2; // ~20-30
  const noise = (rand() - 0.5) * 8;
  const raw = 40 + degen * 0.25 + (halflife / 10) + mcapSignal + noise - mutationPenalty;
  const score = Math.max(3, Math.min(98, Math.round(raw)));

  const reasons: string[] = [];
  if (degen > 75) reasons.push(`degen-score of both parents (avg ${Math.round(degen)}) front-loads virality`);
  else reasons.push(`moderate degen-score (avg ${Math.round(degen)}) implies slower burn`);
  if (halflife > 144) reasons.push(`inherited long half-life (${halflife}h) — survives cycles`);
  else if (halflife < 48) reasons.push(`short half-life (${halflife}h) — pump-or-die risk`);
  if (mutated >= 3) reasons.push(`${mutated} mutated genes — high novelty, high fragility`);
  else if (mutated >= 1) reasons.push(`${mutated} clean mutation(s) — differentiated without being noise`);
  if (a.genes.community.chaininess.some((c) => b.genes.community.chaininess.includes(c))) {
    reasons.push("overlapping community chaininess — compound network effect");
  } else {
    reasons.push("disjoint community tags — child must bridge two tribes");
  }
  return { score, reasons };
}

export function breed(a: Token, b: Token, opts?: { mutationRate?: number; count?: number; baseSeed?: number }): ChildMeme[] {
  const mutationRate = opts?.mutationRate ?? 0.18;
  const count = opts?.count ?? 3;
  const baseSeed = opts?.baseSeed ?? Date.now();

  const dnaA = extractDNA(a);
  const dnaB = extractDNA(b);

  const children: ChildMeme[] = [];
  for (let i = 0; i < count; i++) {
    const seed = hash(a.id + b.id + i) ^ baseSeed;
    let dna = crossover(dnaA, dnaB, seed);
    // each child has a different mutation pressure
    const rate = mutationRate * (0.6 + i * 0.35);
    dna = mutate(dna, rate, seed);

    const hue = hueFromGenes(a.hue, b.hue);
    const nm = nameFromDNA(dna, seed);
    const survival = survivalScore(dna, a, b, seed);
    children.push({
      id: `CHILD-${seed.toString(36).slice(-6).toUpperCase()}`,
      name: nm.name,
      symbol: nm.symbol,
      sigil: nm.sigil,
      hue,
      palette: [hue, "#0a0a12", i % 2 ? b.hue : a.hue],
      lore: loreFromDNA(dna, [a.symbol, b.symbol]),
      dna,
      survival: survival.score,
      survivalReasons: survival.reasons,
      imagePrompt: promptFromDNA(dna, hue),
      parents: [a.id, b.id]
    });
  }
  return children;
}
