"use client";
import { useEffect, useState } from "react";
import type { Token } from "@/lib/tokens";
import type { ChildMeme } from "@/lib/dna";
import { DNAHelix } from "./DNAHelix";

type Phase = "prep" | "extract" | "align" | "cross" | "mutate" | "synth" | "done";

const STEPS: { phase: Phase; label: string; sub: string; duration: number }[] = [
  { phase: "prep", label: "00 · chamber prep", sub: "cryo-loading samples, sanitizing vectors", duration: 900 },
  { phase: "extract", label: "01 · DNA extraction", sub: "parsing visual / narrative / timing / community genes", duration: 1600 },
  { phase: "align", label: "02 · chromosome alignment", sub: "pairing loci, computing dominance weights", duration: 1400 },
  { phase: "cross", label: "03 · crossover", sub: "interleaving parental allele streams", duration: 1500 },
  { phase: "mutate", label: "04 · mutation drift", sub: "applying stochastic trait permutations", duration: 1600 },
  { phase: "synth", label: "05 · phenotype synthesis", sub: "flux-diffusing visual offspring", duration: 2200 },
  { phase: "done", label: "06 · ready for observation", sub: "3 viable children extracted", duration: 600 }
];

type Props = {
  parentA: Token;
  parentB: Token;
  onDone: (children: ChildMeme[]) => void;
  stream: () => Promise<ChildMeme[]>;
};

export function BreedingSequence({ parentA, parentB, onDone, stream }: Props) {
  const [stepIdx, setStepIdx] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [children, setChildren] = useState<ChildMeme[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;
    (async () => {
      // fire the breed request in parallel with the animation
      const promise = stream();
      for (let i = 0; i < STEPS.length; i++) {
        if (cancelled) return;
        setStepIdx(i);
        await new Promise((r) => (timeout = setTimeout(r, STEPS[i].duration)));
      }
      const c = await promise;
      if (cancelled) return;
      setChildren(c);
      onDone(c);
    })();
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const s = STEPS[stepIdx];
    if (!s) return;
    setLog((l) => [`> ${s.label.toUpperCase()} → ${s.sub}`, ...l].slice(0, 14));
  }, [stepIdx]);

  const progress = ((stepIdx + 1) / STEPS.length) * 100;

  return (
    <div className="relative grid gap-6 lg:grid-cols-[1fr_1.2fr_1fr]">
      <ParentPanel token={parentA} label="PARENT A" />
      <CenterRig step={STEPS[stepIdx]} progress={progress} log={log} />
      <ParentPanel token={parentB} label="PARENT B" mirror />
    </div>
  );
}

function ParentPanel({ token, label, mirror }: { token: Token; label: string; mirror?: boolean }) {
  return (
    <div className="lab-frame relative p-4" style={{ borderColor: `${token.hue}55` }}>
      <span className="cross-tl" style={{ color: token.hue }} />
      <span className="cross-tr" style={{ color: token.hue }} />
      <span className="cross-bl" style={{ color: token.hue }} />
      <span className="cross-br" style={{ color: token.hue }} />
      <div className="mb-3 flex items-center justify-between text-[10px] uppercase tracking-[0.24em]">
        <span className="text-acid/60">{label}</span>
        <span style={{ color: token.hue }}>{token.id.slice(0, 8)}…</span>
      </div>
      <div className={`flex ${mirror ? "flex-row-reverse" : ""} items-center gap-4`}>
        <div
          className="relative grid h-20 w-20 shrink-0 place-items-center"
          style={{ boxShadow: `inset 0 0 0 1px ${token.hue}, 0 0 22px ${token.hue}55` }}
        >
          <span className="font-han text-4xl font-bold" style={{ color: token.hue, textShadow: `0 0 12px ${token.hue}` }}>
            {token.sigil}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold" style={{ color: token.hue }}>{token.name}</div>
          <div className="text-[10px] text-acid/60 uppercase tracking-[0.2em]">${token.symbol} · {token.chain}</div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-acid/70">
            <span>MC</span><span style={{ color: token.hue }}>{fmt(token.mcap)}</span>
            <span>VOL 24h</span><span style={{ color: token.hue }}>{fmt(token.volume24h)}</span>
            <span>DEGEN</span><span style={{ color: token.hue }}>{token.genes.community.degenScore}/100</span>
            <span>HALF-LIFE</span><span style={{ color: token.hue }}>{token.genes.timing.halfLifeH}h</span>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-1">
        {token.genes.visual.slice(0, 4).map((v) => (
          <span key={v} className="border px-1.5 py-[2px] text-[9px] uppercase tracking-[0.14em]" style={{ borderColor: `${token.hue}44`, color: token.hue }}>
            {v}
          </span>
        ))}
      </div>
      <div className="mt-3 h-20 overflow-hidden">
        <svg width="100%" height="80" viewBox="0 0 200 80">
          {Array.from({ length: 40 }).map((_, i) => {
            const x = (i / 40) * 200;
            const y = 40 + Math.sin((i / 40) * Math.PI * 6) * 20 * (0.4 + 0.6 * Math.sin(i));
            return <rect key={i} x={x - 1} y={y} width="2" height={20 + (i % 7) * 3} fill={token.hue} opacity={0.2 + (i % 7) / 14} />;
          })}
        </svg>
      </div>
      <div className="mt-2 flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-acid/50">
        <span>signal/sec</span>
        <span className="reticle-pulse" style={{ color: token.hue }}>extracting…</span>
      </div>
    </div>
  );
}

function CenterRig({ step, progress, log }: { step: { phase: Phase; label: string; sub: string }; progress: number; log: string[] }) {
  return (
    <div className="lab-frame relative flex flex-col items-center gap-3 p-4" style={{ borderColor: "#b8ff2b55" }}>
      <span className="cross-tl text-acid" />
      <span className="cross-tr text-acid" />
      <span className="cross-bl text-acid" />
      <span className="cross-br text-acid" />

      <div className="flex w-full items-center justify-between text-[10px] uppercase tracking-[0.24em]">
        <span className="text-acid/60">chamber-01 / crosspipe</span>
        <span className="text-plasma glow-plasma reticle-pulse">LIVE</span>
      </div>

      <div className="relative grid place-items-center">
        <div className="absolute inset-0 -z-10">
          <svg viewBox="0 0 400 400" width="100%" height="100%">
            {Array.from({ length: 6 }).map((_, i) => (
              <circle key={i} cx="200" cy="200" r={40 + i * 28} fill="none" stroke="#b8ff2b" strokeOpacity={0.08 + i * 0.01} strokeDasharray="2 6" />
            ))}
          </svg>
        </div>
        <DNAHelix width={220} height={320} speed={1.2} colors={["#b8ff2b", "#ff2bd6"]} />
      </div>

      <div className="w-full">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-acid/70">
          <span>{step.label}</span>
          <span className="text-cyan glow-cyan">{Math.round(progress)}%</span>
        </div>
        <div className="mt-1 h-1 w-full bg-ink-200">
          <div
            className="h-1 bg-acid"
            style={{ width: `${progress}%`, boxShadow: "0 0 12px #b8ff2b, 0 0 2px #b8ff2b" }}
          />
        </div>
        <p className="mt-1 text-[11px] text-bone/80 caret">{step.sub}</p>
      </div>

      <div className="mt-2 h-32 w-full overflow-hidden border border-acid/20 bg-black/40 p-2 text-[10px] leading-snug">
        {log.map((line, i) => (
          <div key={i} className="text-acid/80" style={{ opacity: 1 - i * 0.08 }}>{line}</div>
        ))}
      </div>
    </div>
  );
}

function fmt(n: number) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toString();
}
