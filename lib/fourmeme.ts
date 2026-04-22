// Live BSC meme token fetcher.
//
// Source: DexScreener public API (no auth, no rate-limit pain at hackathon scale).
// Why DexScreener: it indexes Four.meme graduated tokens + every other BSC pancake
// pair, and gives us the real signals (mcap, vol24, liquidity, txn velocity, age)
// that we need to derive cypherpunk DNA deterministically — no LLM credits burned
// per token.
//
// Genes are derived from observable on-chain patterns, not invented:
//  - degenScore = txn velocity vs liquidity ratio
//  - halfLifeH  = function of age + sustained volume
//  - peakHour   = address-hash deterministic
//  - chaininess = keyword extraction from token name/symbol
//
// Falls back to the static TOKENS array if DexScreener is unreachable.

import type { Token, TokenGenes } from "./tokens";
import { TOKENS as MOCK_TOKENS } from "./tokens";

const DEXSCREENER = "https://api.dexscreener.com/latest/dex/search";
// keyword sweep — broad enough to surface real BSC meme variety, narrow enough
// to skip random shitcoins. order matters: top hits per keyword get priority.
const SEARCH_QUERIES = [
  "doge", "pepe", "shiba", "cat", "moon",
  "inu", "baby", "elon", "frog", "bnb"
];
const CACHE_TTL_MS = 5 * 60_000; // 5 minutes; live enough for a hackathon, cheap on the API
const MIN_LIQUIDITY_USD = 5_000;
const TOP_N = 12;

let cache: { tokens: Token[]; ts: number } | null = null;
let inflight: Promise<Token[]> | null = null;

export async function fetchLiveTokens(): Promise<Token[]> {
  if (cache && Date.now() - cache.ts < CACHE_TTL_MS) return cache.tokens;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const all: DexPair[] = [];
      // fan out searches in parallel
      const results = await Promise.allSettled(
        SEARCH_QUERIES.map((q) =>
          fetch(`${DEXSCREENER}?q=${encodeURIComponent(q)}`, {
            // no caching on Next side — we have our own
            cache: "no-store",
            headers: { Accept: "application/json" }
          }).then((r) => (r.ok ? r.json() : { pairs: [] }))
        )
      );
      for (const r of results) {
        if (r.status !== "fulfilled") continue;
        const j = r.value as { pairs?: DexPair[] };
        for (const p of j.pairs ?? []) {
          if (p.chainId === "bsc" && p.baseToken?.address) all.push(p);
        }
      }

      // dedupe by base token address; keep the deepest pair per token
      const byAddr = new Map<string, DexPair>();
      for (const p of all) {
        const addr = p.baseToken.address.toLowerCase();
        const cur = byAddr.get(addr);
        const liq = p.liquidity?.usd ?? 0;
        if (!cur || liq > (cur.liquidity?.usd ?? 0)) byAddr.set(addr, p);
      }

      const tokens = [...byAddr.values()]
        .filter((p) => (p.liquidity?.usd ?? 0) > MIN_LIQUIDITY_USD)
        .sort((a, b) => (b.volume?.h24 ?? 0) - (a.volume?.h24 ?? 0))
        .slice(0, TOP_N)
        .map(pairToToken);

      if (tokens.length === 0) throw new Error("no live tokens");
      cache = { tokens, ts: Date.now() };
      return tokens;
    } catch (e) {
      console.error("[fourmeme] fetchLiveTokens failed, using mock fallback", e);
      // serve mock so the demo never breaks
      cache = { tokens: MOCK_TOKENS, ts: Date.now() };
      return MOCK_TOKENS;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export async function getLiveToken(id: string): Promise<Token | undefined> {
  const list = await fetchLiveTokens();
  const lower = id.toLowerCase();
  return list.find((t) => t.id.toLowerCase() === lower);
}

// ---------- mapping ----------

type DexPair = {
  chainId: string;
  pairAddress?: string;
  pairCreatedAt?: number;
  priceUsd?: string;
  baseToken: { address: string; name?: string; symbol?: string };
  quoteToken?: { symbol?: string };
  liquidity?: { usd?: number };
  volume?: { h24?: number; h6?: number; h1?: number };
  marketCap?: number;
  fdv?: number;
  txns?: { h24?: { buys?: number; sells?: number } };
  priceChange?: { h24?: number; h6?: number; h1?: number };
  info?: { imageUrl?: string };
};

const SIGIL_POOL = [
  "龙","喵","鬼","福","囍","财","气","禅","梦","玄",
  "焰","雷","星","月","影","风","金","虎","猴","狼"
];
const HUE_POOL = [
  "#b8ff2b", "#ff2bd6", "#2bf0ff", "#ffcc00", "#ff3355",
  "#8fd100", "#9d4edd", "#ff7e36", "#22d3ee", "#a8ff5e"
];

function pairToToken(p: DexPair): Token {
  const addr = p.baseToken.address.toLowerCase();
  const sym = sanitizeSymbol(p.baseToken.symbol || "TKN");
  const name = (p.baseToken.name || sym).slice(0, 28);
  const seed = hash(addr);

  const hue = HUE_POOL[seed % HUE_POOL.length];
  const altHue = HUE_POOL[(seed >>> 7) % HUE_POOL.length];
  const sigil = SIGIL_POOL[(seed >>> 3) % SIGIL_POOL.length];

  const ageMs = p.pairCreatedAt ? Date.now() - p.pairCreatedAt : 30 * 86400_000;
  const ageDays = Math.max(0.1, ageMs / 86400_000);
  const txns24 = (p.txns?.h24?.buys ?? 0) + (p.txns?.h24?.sells ?? 0);
  const vol24 = p.volume?.h24 ?? 0;
  const liq = p.liquidity?.usd ?? 0;
  const mcap = p.marketCap ?? p.fdv ?? 0;

  // degenScore: txn velocity normalized vs liquidity, capped 0..100
  const degen = clamp(
    Math.round(
      6 * Math.log10(1 + txns24) +
      8 * Math.log10(1 + vol24 / Math.max(1, liq)) +
      Math.abs(p.priceChange?.h24 ?? 0) * 0.4
    ),
    3,
    99
  );

  // halfLife: older + sustained-volume tokens last longer
  const halfLifeH = clamp(
    Math.round(ageDays * 4 + Math.log10(1 + vol24) * 14),
    12,
    720
  );

  // peakHour from address hash — stable per token
  const peakHour = seed % 24;

  // crude holder estimate from liquidity / median-bag
  const avgBag = clamp(Math.round(liq / Math.max(20, txns24)), 12, 4000);
  const holders = clamp(Math.round((liq / avgBag) * 4), 60, 250_000);

  const genes: TokenGenes = {
    visual: keywordsFromName(name + " " + sym, "visual"),
    narrative: keywordsFromName(name + " " + sym, "narrative"),
    timing: {
      launched: new Date(p.pairCreatedAt ?? Date.now()).toISOString(),
      peakHour,
      halfLifeH
    },
    community: {
      holders,
      avgBag,
      degenScore: degen,
      chaininess: keywordsFromName(name + " " + sym, "community")
    }
  };

  return {
    id: addr,
    symbol: sym,
    name,
    sigil,
    chain: "BSC",
    mcap,
    volume24h: vol24,
    priceUsd: parseFloat(p.priceUsd ?? "0"),
    hue,
    palette: [hue, "#0a0a12", altHue],
    genes,
    blurb: blurbFromPair(p, degen)
  };
}

function sanitizeSymbol(s: string): string {
  return s.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 8) || "TKN";
}

const KEYWORD_TAGS: Record<"visual" | "narrative" | "community", Record<string, string[]>> = {
  visual: {
    doge: ["shiba-silhouette", "gold-coin-wash"],
    pepe: ["chromatic-frog", "glitch-mouth"],
    shib: ["floppy-ear", "ink-tail"],
    cat:  ["whisker-pixel", "kawaii-eyes"],
    inu:  ["sharp-fang", "fur-shader"],
    baby: ["pastel-blob", "sticker-eyes"],
    moon: ["crescent-glow", "lunar-orbit"],
    elon: ["chrome-helmet", "rocket-vapor"],
    frog: ["wet-skin-render", "lily-pad"],
    bnb:  ["yellow-diamond", "binance-glow"],
    chain:["link-mesh", "node-graph"]
  },
  narrative: {
    doge: ["bsc-OG arc", "old-money meme"],
    pepe: ["multiverse return", "retail revenge"],
    shib: ["army cohort", "leash dynamics"],
    cat:  ["yandere economics", "cosplay raid"],
    inu:  ["pack alpha", "loyalty pump"],
    baby: ["fork lineage", "next-gen recycle"],
    moon: ["cycle worship", "ATH ritual"],
    elon: ["tweet-driven volatility", "cult-of-personality"],
    frog: ["pond ecology", "spore-spread"],
    bnb:  ["chain-loyal alpha", "CZ orbit"]
  },
  community: {
    doge: ["BSC-maxi", "CZ orbit"],
    pepe: ["4chan-adjacent", "memecore"],
    shib: ["ARMY-bag", "leash-hodlers"],
    cat:  ["JP/KR crossover", "anime-degens"],
    inu:  ["pack-loyal", "CN primetime"],
    baby: ["fork-farmers", "airdrop-hunters"],
    moon: ["lunar-cycle", "KOL burn squad"],
    elon: ["X-spaces", "retail-twitter"],
    frog: ["pond-cult", "CN-EN bilingual"],
    bnb:  ["BSC-native", "binance-ecosystem"]
  }
};

const FILLERS: Record<string, string[]> = {
  visual: ["neon-rim", "void-bg", "grain-overlay", "anamorphic-flare"],
  narrative: ["bsc folklore", "liquidity ghost", "exit-pump arc", "midnight alpha"],
  community: ["bsc-degens", "tg-cluster", "wechat-native", "tier-2 city diaspora"]
};

function keywordsFromName(text: string, kind: "visual" | "narrative" | "community"): string[] {
  const lower = text.toLowerCase();
  const pool = KEYWORD_TAGS[kind];
  const hits: string[] = [];
  for (const k of Object.keys(pool)) {
    if (lower.includes(k)) hits.push(...pool[k]);
  }
  // dedupe + pad with fillers
  const seen = new Set<string>(hits);
  const fillers = FILLERS[kind];
  let i = 0;
  while (seen.size < 3 && i < fillers.length) {
    seen.add(fillers[i++]);
  }
  return [...seen].slice(0, 4);
}

function blurbFromPair(p: DexPair, degen: number): string {
  const sym = p.baseToken.symbol || "tkn";
  const liq = p.liquidity?.usd ?? 0;
  const vol = p.volume?.h24 ?? 0;
  if (vol > liq * 2) return `${sym} · vol > liq, pump-mode active`;
  if (degen > 80) return `${sym} · degen-score ${degen}, frothy churn`;
  if (liq > 250_000) return `${sym} · deep book, slow-burn alpha`;
  return `${sym} · live on BSC, pancake routed`;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}
