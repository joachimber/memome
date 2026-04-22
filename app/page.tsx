"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { TOKENS as MOCK_TOKENS, type Token } from "@/lib/tokens";
import { breed, type ChildMeme } from "@/lib/dna";
import { HeaderBar } from "@/components/HeaderBar";
import { TokenCard } from "@/components/TokenCard";
import { DNAHelix } from "@/components/DNAHelix";
import { BreedingSequence } from "@/components/BreedingSequence";
import { ChildReveal } from "@/components/ChildReveal";
import { PhyloTree, type TreeEvent } from "@/components/PhyloTree";

type Phase = "intro" | "select" | "breed" | "reveal";

const LS_KEY = "memome.events.v1";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [a, setA] = useState<Token | null>(null);
  const [b, setB] = useState<Token | null>(null);
  const [children, setChildren] = useState<ChildMeme[] | null>(null);
  const [events, setEvents] = useState<TreeEvent[]>([]);
  // tokens: seed with mock so SSR + first paint never look empty; replace with
  // live BSC pairs as soon as /api/tokens resolves
  const [tokens, setTokens] = useState<Token[]>(MOCK_TOKENS);
  const [tokensSource, setTokensSource] = useState<"mock" | "live">("mock");
  const selectRef = useRef<HTMLDivElement>(null);
  const labRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const treeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) setEvents(JSON.parse(raw));
    } catch {}
  }, []);

  // pull live BSC tokens from DexScreener via our /api/tokens route
  useEffect(() => {
    let cancelled = false;
    fetch("/api/tokens")
      .then((r) => r.json())
      .then((j) => {
        if (cancelled || !Array.isArray(j.tokens) || j.tokens.length === 0) return;
        setTokens(j.tokens as Token[]);
        setTokensSource("live");
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(events)); } catch {}
  }, [events]);

  const canBreed = a && b && a.id !== b.id;

  const pick = (t: Token) => {
    if (a?.id === t.id) { setA(null); return; }
    if (b?.id === t.id) { setB(null); return; }
    if (!a) return setA(t);
    if (!b) return setB(t);
    setA(b); setB(t);
  };

  async function runBreed(): Promise<ChildMeme[]> {
    if (!a || !b) return [];
    // try venice-enriched; fall back to local synthesis if offline
    try {
      const r = await fetch("/api/breed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ a: a.id, b: b.id, seed: Date.now(), mutationRate: 0.22 })
      });
      if (r.ok) {
        const j = await r.json();
        return j.children as ChildMeme[];
      }
    } catch {}
    return breed(a, b, { baseSeed: Date.now(), mutationRate: 0.22 });
  }

  function startBreed() {
    if (!canBreed) return;
    setPhase("breed");
    setTimeout(() => labRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }

  function onBreedDone(kids: ChildMeme[]) {
    setChildren(kids);
    setPhase("reveal");
    const newEvents: TreeEvent[] = kids.map((c) => ({
      id: c.id,
      ts: Date.now(),
      parents: [a!.id, b!.id],
      child: c
    }));
    setEvents((e) => [...e, ...newEvents]);
    // scroll to the PROGENY (not the tree). user can scroll further to see the tree.
    setTimeout(() => revealRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
  }

  return (
    <main className="relative min-h-screen">
      <HeaderBar />
      <Hero onBegin={() => { setPhase("select"); setTimeout(() => selectRef.current?.scrollIntoView({ behavior: "smooth" }), 50); }} />

      <section ref={selectRef} className="mx-auto max-w-[1400px] px-5 py-12">
        <SectionHead
          idx="02"
          title="select parents"
          sub="pick two Four.meme tokens. dominance, timing, and community genes cross-pair automatically."
        />
        <PickerBar a={a} b={b} onClear={() => { setA(null); setB(null); }} onBreed={startBreed} canBreed={!!canBreed} source={tokensSource} count={tokens.length} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tokens.map((t) => (
            <TokenCard
              key={t.id}
              token={t}
              selected={a?.id === t.id ? "A" : b?.id === t.id ? "B" : false}
              onClick={() => pick(t)}
            />
          ))}
        </div>
      </section>

      <section ref={labRef} className="mx-auto max-w-[1400px] px-5 pb-8">
        {phase === "breed" && a && b && (
          <>
            <SectionHead idx="03" title="crosspipe · chamber 01" sub="dna extraction → alignment → crossover → mutation → flux synthesis" />
            <BreedingSequence parentA={a} parentB={b} onDone={onBreedDone} stream={runBreed} />
          </>
        )}
      </section>

      <section ref={revealRef} className="mx-auto max-w-[1400px] px-5 pb-12">
        {phase === "reveal" && children && (
          <>
            <SectionHead
              idx="04"
              title="progeny · 03 viable children"
              sub={`genotypes stabilized. survival probabilities calibrated against ${a!.symbol} × ${b!.symbol} precedent.`}
              right={
                <button
                  onClick={() => { setPhase("select"); setChildren(null); setTimeout(() => selectRef.current?.scrollIntoView({ behavior: "smooth" }), 50); }}
                  className="border border-acid/60 px-3 py-1.5 text-[10.5px] uppercase tracking-[0.22em] text-acid hover:bg-acid hover:text-black"
                >
                  + new crossbreed
                </button>
              }
            />
            <ChildReveal children={children} parentA={a!} parentB={b!} />
          </>
        )}
      </section>

      <section ref={treeRef} className="mx-auto max-w-[1400px] px-5 pb-20">
        <SectionHead
          idx="05"
          title="phylogenetic map"
          sub={`${events.length} crossbreeds recorded. drag to pan · scroll to zoom · click a node to inspect.`}
          right={
            <button
              onClick={() => { if (confirm("clear lineage history?")) setEvents([]); }}
              className="border border-acid/30 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-acid/70 hover:border-blood hover:text-blood"
            >
              purge lineage
            </button>
          }
        />
        <PhyloTree parents={tokens} events={events} />
      </section>

      <Footer />
    </main>
  );
}

function Hero({ onBegin }: { onBegin: () => void }) {
  return (
    <section className="relative overflow-hidden border-b border-acid/30">
      <div className="pointer-events-none absolute inset-0 -z-0">
        <Grid />
      </div>
      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-5 py-14 lg:grid-cols-[1.35fr_1fr] lg:py-20">
        <div>
          <Tag>EXP · 00421 / FOUR.MEME AI SPRINT</Tag>
          <h1 className="mt-5 font-display text-[56px] font-bold leading-[0.95] tracking-tight text-bone sm:text-[72px] lg:text-[104px]">
            splice <span className="glow-acid text-acid">memes</span>
            <br />
            <span className="font-han text-plasma glow-plasma">殖</span>
            <span className="text-bone">/</span>
            <span className="glow-plasma text-plasma">breed</span> them
          </h1>
          <p className="mt-6 max-w-xl text-[13.5px] leading-relaxed text-bone/80">
            MEMOME is a meme genetics lab. feed it two Four.meme parents; it extracts <span className="text-acid">visual</span>,
            <span className="text-plasma"> narrative</span>, <span className="text-cyan">timing</span>, and
            <span className="text-caution"> community</span> chromosomes, performs crossover + mutation, and renders three
            children with flux portraits and survival scores. the lineage map remembers everything.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              onClick={onBegin}
              className="focusable group relative border border-acid bg-acid px-5 py-3 font-bold uppercase tracking-[0.26em] text-black"
              style={{ boxShadow: "0 0 32px rgba(184,255,43,0.35), inset 0 0 18px rgba(0,0,0,0.3)" }}
            >
              begin splicing →
              <span className="absolute inset-x-0 -bottom-1 mx-auto h-[2px] w-2/3 bg-acid" style={{ boxShadow: "0 0 14px #b8ff2b" }} />
            </button>
            <a
              href="#how"
              className="border border-acid/50 px-4 py-3 text-[11px] uppercase tracking-[0.26em] text-acid/80 hover:bg-acid/10"
            >
              inspect the science ↘
            </a>
            <span className="ml-1 hidden text-[10px] uppercase tracking-[0.24em] text-acid/50 md:inline">
              press <span className="kbd">SPACE</span> to begin
            </span>
          </div>
          <HeroStats />
        </div>
        <div className="relative">
          <div className="lab-frame relative mx-auto aspect-[3/4] w-full max-w-[360px]">
            <span className="cross-tl text-acid" />
            <span className="cross-tr text-acid" />
            <span className="cross-bl text-acid" />
            <span className="cross-br text-acid" />
            <div className="absolute left-3 top-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-acid/70">
              <span>sample ▸ HANZI × PEPE4</span>
              <span className="text-plasma reticle-pulse">●</span>
            </div>
            <div className="absolute right-3 top-3 text-[10px] uppercase tracking-[0.24em] text-acid/60">chamber-01</div>
            <div className="grid h-full place-items-center">
              <DNAHelix width={260} height={380} speed={0.9} colors={["#b8ff2b", "#ff2bd6"]} />
            </div>
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-acid/60">
              <span>crossover ready</span>
              <span className="text-cyan glow-cyan">flux-dev online</span>
            </div>
          </div>
          <ScrollingTicker />
        </div>
      </div>
      <HowItWorks />
    </section>
  );
}

function HeroStats() {
  const stats = [
    { k: "parent pool", v: "13" },
    { k: "mutation drift", v: "3.1%" },
    { k: "avg half-life", v: "128h" },
    { k: "chain", v: "BSC" }
  ];
  return (
    <dl className="mt-9 grid max-w-xl grid-cols-2 gap-0 border-l border-t border-acid/30 text-bone sm:grid-cols-4">
      {stats.map((s) => (
        <div key={s.k} className="border-b border-r border-acid/30 p-3">
          <dt className="text-[10px] uppercase tracking-[0.22em] text-acid/60">{s.k}</dt>
          <dd className="mt-1 font-display text-[22px] font-bold text-acid glow-acid">{s.v}</dd>
        </div>
      ))}
    </dl>
  );
}

function ScrollingTicker() {
  const labels = [
    "VIS-01 neon-calligraphy", "NAR-02 diaspora alpha", "TIM-01 14:00 UTC", "COM-01 CN primetime",
    "VIS-04 glitch-mouth", "NAR-03 retail revenge", "COM-02 4chan-adjacent", "TIM-02 48h half-life"
  ];
  return (
    <div className="mt-6 border border-acid/20 bg-black/40 p-3">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em]">
        <span className="text-acid/60">extraction log</span>
        <span className="text-cyan glow-cyan reticle-pulse">LIVE</span>
      </div>
      <div className="mt-2 max-h-[130px] space-y-1 overflow-hidden font-mono text-[10.5px] text-acid/80">
        {labels.map((l, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-acid/40">{(0x1f + i).toString(16)}</span>
            <span className="truncate">{l}</span>
            <span className="ml-auto text-plasma">✓</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { i: "01", t: "genotype", d: "parse visual motifs, lore fragments, timing signatures, and cohort tags from each parent into a 4-chromosome strand." },
    { i: "02", t: "crossover", d: "interleave parental alleles weighted by dominance; each child gets a unique recombination ordering." },
    { i: "03", t: "mutate", d: "apply stochastic trait permutations from the pool; drift rate tunable per child to maximize novelty without over-randomizing." },
    { i: "04", t: "synthesize", d: "flux-dev renders the phenotype; venice llm writes the lore; survival score is calibrated against parent half-lives and degen score." }
  ];
  return (
    <div id="how" className="border-t border-acid/20 bg-black/35">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-px bg-acid/20 px-0 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <div key={s.i} className="relative bg-ink-50 p-5">
            <span className="cross-tl text-acid/40" />
            <div className="text-[10px] uppercase tracking-[0.24em] text-acid/60">step · {s.i}</div>
            <div className="mt-1 font-display text-xl font-bold text-bone">{s.t}</div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-bone/70">{s.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PickerBar({ a, b, canBreed, onBreed, onClear, source, count }: { a: Token | null; b: Token | null; canBreed: boolean; onBreed: () => void; onClear: () => void; source: "mock" | "live"; count: number }) {
  return (
    <div className="lab-frame mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
      <span className="cross-tl text-acid" />
      <span className="cross-tr text-acid" />
      <span className="cross-bl text-acid" />
      <span className="cross-br text-acid" />
      <div className="flex items-center gap-4">
        <Slot label="PARENT A" token={a} hue="#2bf0ff" />
        <div className="text-cyan font-display text-2xl">×</div>
        <Slot label="PARENT B" token={b} hue="#ff2bd6" />
      </div>
      <div className="flex items-center gap-2">
        <span
          className="hidden md:inline-flex items-center gap-2 border px-2 py-1 text-[9.5px] uppercase tracking-[0.22em]"
          style={{
            borderColor: source === "live" ? "#b8ff2b66" : "#ffcc0066",
            color: source === "live" ? "#b8ff2b" : "#ffcc00"
          }}
          title={source === "live" ? "live BSC pairs from DexScreener" : "mock catalog (live fetch pending)"}
        >
          <span
            className="h-1.5 w-1.5 animate-pulse_soft"
            style={{
              background: source === "live" ? "#b8ff2b" : "#ffcc00",
              boxShadow: source === "live" ? "0 0 8px #b8ff2b" : "0 0 8px #ffcc00"
            }}
          />
          {source === "live" ? `live · ${count} bsc pairs` : `mock · loading…`}
        </span>
        <button
          onClick={onClear}
          disabled={!a && !b}
          className="border border-acid/30 px-3 py-2 text-[10px] uppercase tracking-[0.22em] text-acid/70 hover:text-acid disabled:opacity-40"
        >
          clear slots
        </button>
        <button
          disabled={!canBreed}
          onClick={onBreed}
          className="focusable relative border border-acid bg-acid px-5 py-2.5 font-bold uppercase tracking-[0.26em] text-black transition-all disabled:border-acid/30 disabled:bg-transparent disabled:text-acid/40"
          style={canBreed ? { boxShadow: "0 0 24px rgba(184,255,43,0.45)" } : undefined}
        >
          {canBreed ? "initiate crossbreed →" : "select two parents"}
        </button>
      </div>
    </div>
  );
}

function Slot({ label, token, hue }: { label: string; token: Token | null; hue: string }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="grid h-12 w-12 place-items-center border"
        style={{ borderColor: token ? token.hue : `${hue}55`, boxShadow: token ? `0 0 18px ${token.hue}66` : undefined }}
      >
        {token ? (
          <span className="font-han text-xl font-bold" style={{ color: token.hue, textShadow: `0 0 8px ${token.hue}` }}>{token.sigil}</span>
        ) : (
          <span className="font-han text-xl text-acid/30">?</span>
        )}
      </div>
      <div className="min-w-[120px]">
        <div className="text-[9.5px] uppercase tracking-[0.2em] text-acid/60">{label}</div>
        <div className="text-sm font-bold" style={{ color: token ? token.hue : "#e8e6d3aa" }}>
          {token ? token.name : "— empty slot —"}
        </div>
        <div className="text-[10px] text-acid/60">{token ? `$${token.symbol} · ${token.chain}` : "awaiting sample"}</div>
      </div>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 border border-acid/40 px-2 py-1 text-[10px] uppercase tracking-[0.3em] text-acid/80">
      <span className="h-1.5 w-1.5 animate-pulse_soft bg-acid" style={{ boxShadow: "0 0 8px #b8ff2b" }} />
      {children}
    </span>
  );
}

function SectionHead({ idx, title, sub, right }: { idx: string; title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b border-acid/25 pb-3">
      <div>
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] text-acid/60">
          <span>§ {idx}</span>
          <span>memome · lab protocol</span>
        </div>
        <h2 className="mt-1 font-display text-3xl font-bold leading-none text-bone">
          {title}
          <span className="ml-2 font-han text-2xl text-plasma glow-plasma">实验</span>
        </h2>
        {sub && <p className="mt-1 max-w-3xl text-[12px] text-bone/70">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

function Grid() {
  return (
    <svg className="absolute inset-0 h-full w-full opacity-60" aria-hidden>
      <defs>
        <pattern id="heroGrid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#b8ff2b" strokeOpacity="0.06" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#heroGrid)" />
    </svg>
  );
}

function Footer() {
  return (
    <footer className="border-t border-acid/20 bg-black/60">
      <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-3 px-5 py-5 text-[10px] uppercase tracking-[0.22em] text-acid/60 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm text-acid glow-acid">MEMOME</span>
          <span>·</span>
          <span>meme genetics laboratory</span>
          <span>·</span>
          <span>four.meme ai sprint / 2026</span>
        </div>
        <div className="flex items-center gap-4">
          <span>flux-dev via venice.ai</span>
          <span>·</span>
          <span>bsc chain</span>
          <span>·</span>
          <span className="text-plasma">⌘ live chamber</span>
        </div>
      </div>
    </footer>
  );
}
