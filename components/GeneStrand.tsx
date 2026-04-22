"use client";
import type { DNA, Gene } from "@/lib/dna";

const CHR_COLOR: Record<string, string> = {
  VIS: "#b8ff2b",
  NAR: "#ff2bd6",
  TIM: "#2bf0ff",
  COM: "#ffcc00"
};

// Parent A is rendered cyan, B is plasma — same accent the picker uses, so the
// eye traces "this gene came from the cyan slot up there".
const ORIGIN_A = "#2bf0ff";
const ORIGIN_B = "#ff2bd6";

export type OriginLegend = {
  aId: string;
  aSym: string;
  bId: string;
  bSym: string;
};

export function GeneStrand({
  dna,
  compact = false,
  origins
}: {
  dna: DNA;
  compact?: boolean;
  origins?: OriginLegend;
}) {
  return (
    <div className="space-y-2">
      {origins && <OriginKey origins={origins} />}
      <div className={compact ? "grid grid-cols-2 gap-[1px]" : "grid grid-cols-2 gap-[1px]"}>
        {dna.genes.map((g, i) => (
          <GeneRow key={g.locus + i} g={g} compact={compact} origins={origins} />
        ))}
      </div>
    </div>
  );
}

function OriginKey({ origins }: { origins: OriginLegend }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border border-acid/15 bg-black/30 px-2 py-1 text-[9.5px] uppercase tracking-[0.2em] text-acid/60">
      <span>origin key</span>
      <Chip label={`A · $${origins.aSym}`} color={ORIGIN_A} />
      <Chip label={`B · $${origins.bSym}`} color={ORIGIN_B} />
      <Chip label="MUT · novel" color="#b8ff2b" />
    </div>
  );
}

function Chip({ label, color }: { label: string; color: string }) {
  return (
    <span
      className="inline-flex items-center border px-1.5 py-[1px] text-[9px] tracking-[0.18em]"
      style={{ color, borderColor: color }}
    >
      {label}
    </span>
  );
}

function GeneRow({ g, compact, origins }: { g: Gene; compact?: boolean; origins?: OriginLegend }) {
  const color = CHR_COLOR[g.chromosome] || "#b8ff2b";
  const isMutation = g.origin === "mutation";
  const fromA = !!origins && g.origin === origins.aId;
  const fromB = !!origins && g.origin === origins.bId;
  const bars = Math.max(2, Math.round(g.dominance * 10));
  // Visual emphasis: mutated genes get an inner glow; parent-derived genes get a
  // thin colored bar on the right indicating which parent contributed them.
  const accent = isMutation ? color : fromA ? ORIGIN_A : fromB ? ORIGIN_B : null;
  return (
    <div
      className="flex items-center justify-between border border-acid/15 bg-ink-100/70 px-2 py-1 text-[10px] leading-tight"
      style={{
        borderLeft: `2px solid ${color}`,
        boxShadow: isMutation ? `inset 0 0 0 1px ${color}30, 0 0 10px ${color}30` : undefined
      }}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="shrink-0 font-bold tracking-wider" style={{ color }}>{g.locus}</span>
        <span className="truncate text-bone/80">{g.value}</span>
        {isMutation && (
          <span
            className="shrink-0 border px-1 text-[8px] uppercase tracking-[0.2em]"
            style={{ color, borderColor: color }}
          >
            MUT
          </span>
        )}
        {!isMutation && fromA && (
          <span
            className="shrink-0 border px-1 text-[8px] uppercase tracking-[0.2em]"
            style={{ color: ORIGIN_A, borderColor: ORIGIN_A }}
            title={`inherited from parent A · $${origins!.aSym}`}
          >
            A
          </span>
        )}
        {!isMutation && fromB && (
          <span
            className="shrink-0 border px-1 text-[8px] uppercase tracking-[0.2em]"
            style={{ color: ORIGIN_B, borderColor: ORIGIN_B }}
            title={`inherited from parent B · $${origins!.bSym}`}
          >
            B
          </span>
        )}
      </div>
      {!compact && (
        <div className="flex items-center gap-[2px]">
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className="inline-block h-2 w-[3px]"
              style={{
                background: i < bars ? (accent ?? color) : "#2a2a3a",
                opacity: i < bars ? 1 : 0.5
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
