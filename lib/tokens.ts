// Synthetic Four.meme tokens. Replace with live API data in prod.
// Each token carries the raw signals Memome uses to synthesize DNA.

export type TokenGenes = {
  visual: string[];     // palette + motif descriptors
  narrative: string[];  // lore fragments
  timing: {
    launched: string;   // ISO
    peakHour: number;   // 0-23 UTC
    halfLifeH: number;  // viral half life in hours
  };
  community: {
    holders: number;
    avgBag: number;       // USD
    degenScore: number;   // 0-100
    chaininess: string[]; // meta tags
  };
};

export type Token = {
  id: string;
  symbol: string;
  name: string;
  sigil: string;         // 1-2 char glyph
  chain: "BSC";
  mcap: number;          // USD
  volume24h: number;     // USD
  priceUsd: number;
  hue: string;           // hex, drives glow color
  palette: [string, string, string];
  genes: TokenGenes;
  blurb: string;         // short pitch
};

export const TOKENS: Token[] = [
  {
    id: "0xdoge88",
    symbol: "HANZI",
    name: "HanziDoge",
    sigil: "汉",
    chain: "BSC",
    mcap: 4_820_000,
    volume24h: 1_120_000,
    priceUsd: 0.0000482,
    hue: "#b8ff2b",
    palette: ["#b8ff2b", "#0a0a12", "#2bf0ff"],
    genes: {
      visual: ["ink-wash", "brush-stroke", "neon-calligraphy", "shiba-silhouette"],
      narrative: ["diaspora", "lunar calendar", "grandma wisdom", "street slang"],
      timing: { launched: "2025-11-02T14:00:00Z", peakHour: 14, halfLifeH: 72 },
      community: { holders: 28_410, avgBag: 62, degenScore: 71, chaininess: ["BNB maxi", "WeChat-native", "CN primetime"] }
    },
    blurb: "shiba in gold ink, seven-stroke alpha"
  },
  {
    id: "0xfrog42",
    symbol: "PEPE4",
    name: "Pepefourth",
    sigil: "四",
    chain: "BSC",
    mcap: 12_300_000,
    volume24h: 5_960_000,
    priceUsd: 0.00012,
    hue: "#2bf0ff",
    palette: ["#2bf0ff", "#0a0a12", "#ff2bd6"],
    genes: {
      visual: ["chromatic-aberration", "glitch-mouth", "cyber-frog", "vaporwave-gridfloor"],
      narrative: ["multiverse", "the fourth", "reincarnated pepe", "retail revenge"],
      timing: { launched: "2025-12-18T09:00:00Z", peakHour: 9, halfLifeH: 48 },
      community: { holders: 41_200, avgBag: 94, degenScore: 88, chaininess: ["4chan-adjacent", "memecore", "hyperliquid refugees"] }
    },
    blurb: "the frog ate the multiverse and burped"
  },
  {
    id: "0xcatgirl",
    symbol: "NYAKO",
    name: "NyakoNyan",
    sigil: "喵",
    chain: "BSC",
    mcap: 820_000,
    volume24h: 210_000,
    priceUsd: 0.0000012,
    hue: "#ff2bd6",
    palette: ["#ff2bd6", "#0a0a12", "#b8ff2b"],
    genes: {
      visual: ["kawaii-gore", "pastel-gradient", "sticker-sheet", "heart-cursor"],
      narrative: ["yandere economics", "virtual idol", "gacha mechanics", "cosplay raid"],
      timing: { launched: "2026-01-09T02:00:00Z", peakHour: 2, halfLifeH: 24 },
      community: { holders: 9_820, avgBag: 18, degenScore: 92, chaininess: ["JP/KR crossover", "Twitter-spaces", "anime degens"] }
    },
    blurb: "tsundere rugpull survivor, pink with a knife"
  },
  {
    id: "0xturtle",
    symbol: "WU64",
    name: "WuWeiTurtle",
    sigil: "龟",
    chain: "BSC",
    mcap: 2_100_000,
    volume24h: 340_000,
    priceUsd: 0.0000201,
    hue: "#8fd100",
    palette: ["#8fd100", "#0a0a12", "#e8e6d3"],
    genes: {
      visual: ["jade-inlay", "stone-relief", "scroll-painting", "lotus-circle"],
      narrative: ["taoist patience", "slow money", "dynasty memes", "wabi-sabi"],
      timing: { launched: "2025-10-03T18:00:00Z", peakHour: 18, halfLifeH: 240 },
      community: { holders: 5_140, avgBag: 380, degenScore: 34, chaininess: ["hodler cult", "CN OG", "no-sell pact"] }
    },
    blurb: "outlives every cycle by doing nothing"
  },
  {
    id: "0xredpacket",
    symbol: "HONG",
    name: "HongbaoFi",
    sigil: "红",
    chain: "BSC",
    mcap: 6_450_000,
    volume24h: 2_810_000,
    priceUsd: 0.000075,
    hue: "#ff3355",
    palette: ["#ff3355", "#0a0a12", "#ffcc00"],
    genes: {
      visual: ["red-envelope", "gold-foil", "firecracker-sparks", "tencent-gradient"],
      narrative: ["lunar new year", "uncle alpha", "rebate loops", "family airdrop"],
      timing: { launched: "2026-02-17T00:00:00Z", peakHour: 12, halfLifeH: 96 },
      community: { holders: 64_300, avgBag: 44, degenScore: 61, chaininess: ["spring-festival", "Chinese-family-chat", "rebate-mining"] }
    },
    blurb: "uncle sent you hongbao, it was leverage"
  },
  {
    id: "0xghost",
    symbol: "GUAI",
    name: "GuaiGhost",
    sigil: "鬼",
    chain: "BSC",
    mcap: 380_000,
    volume24h: 112_000,
    priceUsd: 0.00000038,
    hue: "#2bf0ff",
    palette: ["#2bf0ff", "#17172a", "#ff2bd6"],
    genes: {
      visual: ["hungry-ghost", "joss-paper", "incense-trail", "hanfu-silk"],
      narrative: ["ancestor yield", "7th-month-drop", "underworld LP", "burn-to-bless"],
      timing: { launched: "2025-08-20T15:00:00Z", peakHour: 3, halfLifeH: 168 },
      community: { holders: 2_310, avgBag: 140, degenScore: 44, chaininess: ["hungry ghost month", "folk-crypto", "midnight traders"] }
    },
    blurb: "burns paper, prints coins, visits at 3am"
  },
  {
    id: "0xdumpling",
    symbol: "JIAO",
    name: "JiaoziJuicer",
    sigil: "饺",
    chain: "BSC",
    mcap: 1_840_000,
    volume24h: 510_000,
    priceUsd: 0.0000184,
    hue: "#ffcc00",
    palette: ["#ffcc00", "#0a0a12", "#b8ff2b"],
    genes: {
      visual: ["steamed-dumpling", "chopstick-pair", "porcelain-bowl", "kitchen-steam"],
      narrative: ["lunar reunion", "grandma-made", "secret-filling", "eat-the-dip"],
      timing: { launched: "2025-12-31T16:00:00Z", peakHour: 19, halfLifeH: 60 },
      community: { holders: 15_620, avgBag: 88, degenScore: 52, chaininess: ["cozycore", "CN food memes", "reunion pumps"] }
    },
    blurb: "every dip is a dumpling, fill is unknown"
  },
  {
    id: "0xdragonet",
    symbol: "LONG8",
    name: "LongLong8",
    sigil: "龍",
    chain: "BSC",
    mcap: 18_900_000,
    volume24h: 9_220_000,
    priceUsd: 0.00021,
    hue: "#b8ff2b",
    palette: ["#b8ff2b", "#0a0a12", "#ff3355"],
    genes: {
      visual: ["imperial-dragon", "cloud-scroll", "gold-leaf", "claw-grip"],
      narrative: ["year of the dragon", "eight fortunes", "emperor arc", "cloud-riding"],
      timing: { launched: "2024-02-10T08:08:00Z", peakHour: 8, halfLifeH: 480 },
      community: { holders: 112_400, avgBag: 410, degenScore: 58, chaininess: ["zodiac alpha", "CN megacap", "uncle whales"] }
    },
    blurb: "old money dragon, eats dips in eights"
  },
  {
    id: "0xmochi",
    symbol: "MOCHI",
    name: "MochiMouth",
    sigil: "糕",
    chain: "BSC",
    mcap: 540_000,
    volume24h: 198_000,
    priceUsd: 0.0000054,
    hue: "#ff2bd6",
    palette: ["#ff2bd6", "#e8e6d3", "#2bf0ff"],
    genes: {
      visual: ["squish-render", "pastel-goo", "sticker-eyes", "bubble-tea-grid"],
      narrative: ["boba alpha", "chewy conviction", "soft rug proof", "diaspora cafe"],
      timing: { launched: "2026-03-14T11:00:00Z", peakHour: 20, halfLifeH: 36 },
      community: { holders: 7_420, avgBag: 36, degenScore: 77, chaininess: ["boba degens", "CN-US diaspora", "cafe-alpha"] }
    },
    blurb: "soft, chewy, never fully rugs — just squishes"
  },
  {
    id: "0xxiaoming",
    symbol: "XMING",
    name: "XiaoMing",
    sigil: "明",
    chain: "BSC",
    mcap: 3_200_000,
    volume24h: 880_000,
    priceUsd: 0.0000032,
    hue: "#2bf0ff",
    palette: ["#2bf0ff", "#0a0a12", "#b8ff2b"],
    genes: {
      visual: ["stick-figure", "math-textbook", "red-correction-pen", "classroom-grid"],
      narrative: ["every joke's xiaoming", "dad-joke yield", "homework airdrop", "test-result pump"],
      timing: { launched: "2025-09-01T07:30:00Z", peakHour: 16, halfLifeH: 120 },
      community: { holders: 38_900, avgBag: 52, degenScore: 49, chaininess: ["student-degens", "family-wechat", "dad joke core"] }
    },
    blurb: "the universal punchline, always in the joke"
  },
  {
    id: "0xwulong",
    symbol: "WUL",
    name: "WulongSpine",
    sigil: "午",
    chain: "BSC",
    mcap: 960_000,
    volume24h: 310_000,
    priceUsd: 0.0000096,
    hue: "#8fd100",
    palette: ["#8fd100", "#17172a", "#ff2bd6"],
    genes: {
      visual: ["tea-ring-stain", "porcelain-cup", "steam-whisp", "tea-ceremony"],
      narrative: ["tea-and-patience", "noon-ritual", "slow-brew-alpha", "oolong-index"],
      timing: { launched: "2025-11-30T12:00:00Z", peakHour: 12, halfLifeH: 200 },
      community: { holders: 4_800, avgBag: 220, degenScore: 38, chaininess: ["tea-core", "midcap hodl", "ritual-alpha"] }
    },
    blurb: "steeped seven times before anyone noticed"
  },
  {
    id: "0xfengshui",
    symbol: "FENG",
    name: "FengFlow",
    sigil: "風",
    chain: "BSC",
    mcap: 2_760_000,
    volume24h: 610_000,
    priceUsd: 0.0000276,
    hue: "#ff2bd6",
    palette: ["#ff2bd6", "#0a0a12", "#ffcc00"],
    genes: {
      visual: ["bagua-mirror", "compass-lines", "incense-smoke", "jade-gradient"],
      narrative: ["qi-flow yield", "home-placement alpha", "ancestral TA", "lucky-number mint"],
      timing: { launched: "2025-07-07T07:07:07Z", peakHour: 7, halfLifeH: 300 },
      community: { holders: 17_200, avgBag: 160, degenScore: 41, chaininess: ["fengshui fund", "auntie-crypto", "lucky-number cohort"] }
    },
    blurb: "charts read like a bagua, buys at 7:07"
  }
];

export const getToken = (id: string) => TOKENS.find((t) => t.id === id);

export const pairKey = (a: string, b: string) => [a, b].sort().join("×");
