"use client";
import { useState } from "react";
import type { ChildMeme } from "@/lib/dna";
import type { Token } from "@/lib/tokens";
import { ChildPortrait } from "./ChildPortrait";
import { GeneStrand } from "./GeneStrand";

type DeployStep = {
  step: string;
  status: "ok" | "fail" | "skipped";
  detail?: string;
  ms?: number;
};
type DeployState =
  | { phase: "idle" }
  | { phase: "running" }
  | { phase: "done"; ok: boolean; steps: DeployStep[]; session?: string; message: string };

type ExplainRow = {
  inheritedFromA: string[];
  inheritedFromB: string[];
  mutations: string[];
  whyName: string;
  whySurvival: string;
  riskFlags: string[];
};
type ExplainState =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "done"; data: ExplainRow; source: string }
  | { phase: "error"; msg: string };

const ORIGIN_A = "#2bf0ff";
const ORIGIN_B = "#ff2bd6";

export function ChildReveal({
  children,
  parentA,
  parentB
}: {
  children: ChildMeme[];
  parentA: Token;
  parentB: Token;
}) {
  const [images, setImages] = useState<Record<string, string | null>>({});
  const [imgLoading, setImgLoading] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<string | null>(children[0]?.id ?? null);
  const [explainOpen, setExplainOpen] = useState<string | null>(children[0]?.id ?? null);
  const [deploys, setDeploys] = useState<Record<string, DeployState>>({});
  const [explains, setExplains] = useState<Record<string, ExplainState>>({});

  const renderFlux = (c: ChildMeme) => {
    if (imgLoading[c.id] || images[c.id]) return;
    setImgLoading((l) => ({ ...l, [c.id]: true }));
    fetch("/api/image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: c.imagePrompt })
    })
      .then((r) => r.json())
      .then((j) => setImages((m) => ({ ...m, [c.id]: j.url ?? null })))
      .catch(() => setImages((m) => ({ ...m, [c.id]: null })))
      .finally(() => setImgLoading((l) => ({ ...l, [c.id]: false })));
  };

  const runDeploy = async (c: ChildMeme) => {
    const cur = deploys[c.id];
    if (cur?.phase === "running") return;
    setDeploys((d) => ({ ...d, [c.id]: { phase: "running" } }));
    try {
      const r = await fetch("/api/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ child: c, confirm: false })
      });
      const j = await r.json();
      setDeploys((d) => ({
        ...d,
        [c.id]: {
          phase: "done",
          ok: !!j.ok,
          steps: Array.isArray(j.steps) ? j.steps : [],
          session: j.session,
          message: j.message || (j.ok ? "auth complete" : "deploy failed")
        }
      }));
    } catch (e) {
      setDeploys((d) => ({
        ...d,
        [c.id]: {
          phase: "done",
          ok: false,
          steps: [],
          message: e instanceof Error ? e.message : "network error"
        }
      }));
    }
  };

  const toggleExplain = (c: ChildMeme) => {
    const willOpen = explainOpen !== c.id;
    setExplainOpen(willOpen ? c.id : null);
    if (!willOpen) return;
    const cur = explains[c.id];
    if (cur?.phase === "done" || cur?.phase === "loading") return;
    setExplains((e) => ({ ...e, [c.id]: { phase: "loading" } }));
    fetch("/api/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ child: c, parentA, parentB })
    })
      .then((r) => r.json())
      .then((j) => {
        if (!j?.explain) throw new Error("no explain payload");
        setExplains((e) => ({
          ...e,
          [c.id]: { phase: "done", data: j.explain as ExplainRow, source: j.source || "qwen3-235b" }
        }));
      })
      .catch((err) =>
        setExplains((e) => ({
          ...e,
          [c.id]: { phase: "error", msg: err instanceof Error ? err.message : "fetch failed" }
        }))
      );
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {children.map((c, idx) => {
        const isOpen = expanded === c.id;
        const isExplainOpen = explainOpen === c.id;
        const dep = deploys[c.id] ?? { phase: "idle" };
        const exp = explains[c.id] ?? { phase: "idle" };
        const fromACount = c.dna.genes.filter((g) => g.origin === parentA.id).length;
        const fromBCount = c.dna.genes.filter((g) => g.origin === parentB.id).length;
        const mutCount = c.dna.genes.filter((g) => g.origin === "mutation").length;
        return (
          <article
            key={c.id}
            className="lab-frame relative flex flex-col gap-3 p-4"
            style={{ borderColor: `${c.hue}44`, boxShadow: `0 0 28px ${c.hue}15` }}
          >
            <span className="cross-tl" style={{ color: c.hue }} />
            <span className="cross-tr" style={{ color: c.hue }} />
            <span className="cross-bl" style={{ color: c.hue }} />
            <span className="cross-br" style={{ color: c.hue }} />

            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em]">
              <span className="text-acid/60">child · {String(idx + 1).padStart(2, "0")}</span>
              <span style={{ color: c.hue }}>{c.id}</span>
            </div>

            <div className="flex items-start gap-3">
              <div className="relative">
                <ChildPortrait child={c} imageUrl={images[c.id]} size={168} />
                {!images[c.id] && (
                  <button
                    onClick={() => renderFlux(c)}
                    disabled={imgLoading[c.id]}
                    className="absolute inset-x-0 bottom-0 border-t bg-black/70 px-1 py-1 text-center text-[9px] uppercase tracking-[0.18em] backdrop-blur-sm transition-colors hover:bg-black/90"
                    style={{ borderColor: `${c.hue}88`, color: c.hue }}
                  >
                    {imgLoading[c.id] ? "rendering ▸ z-image" : "▸ render flux portrait"}
                  </button>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] uppercase tracking-[0.2em] text-acid/60">${c.symbol}</div>
                <h3
                  className="font-display text-xl font-bold leading-tight"
                  style={{ color: c.hue, textShadow: `0 0 10px ${c.hue}80` }}
                >
                  {c.name}
                </h3>
                {c.tagline && (
                  <div className="mt-0.5 text-[10.5px] italic text-bone/70">"{c.tagline}"</div>
                )}
                <SurvivalMeter score={c.survival} hue={c.hue} />
              </div>
            </div>

            <InheritanceBar
              fromA={fromACount}
              fromB={fromBCount}
              mut={mutCount}
              aSym={parentA.symbol}
              bSym={parentB.symbol}
              hue={c.hue}
            />

            <p className="text-[11px] leading-snug text-bone/80">{c.lore}</p>

            <div className="border border-acid/20 bg-black/40 p-2">
              <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-acid/60">
                <span>survival · reasoning</span>
                <span className="text-plasma">{c.survival}%</span>
              </div>
              <ul className="space-y-0.5 text-[10.5px] leading-snug text-bone/80">
                {c.survivalReasons.map((r, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="shrink-0" style={{ color: c.hue }}>◆</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => toggleExplain(c)}
              className="focusable flex items-center justify-between border border-plasma/40 bg-plasma/5 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.22em] text-plasma transition-colors hover:bg-plasma/15"
            >
              <span>
                {isExplainOpen ? "hide ▸ why this child" : "explain ▸ why this child"}
              </span>
              <span className="text-[9px] text-plasma/60">qwen3-235b</span>
            </button>

            {isExplainOpen && (
              <ExplainPanel exp={exp} aSym={parentA.symbol} bSym={parentB.symbol} hue={c.hue} />
            )}

            <button
              onClick={() => setExpanded(isOpen ? null : c.id)}
              className="focusable flex items-center justify-between border border-acid/30 bg-ink-100 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.22em] text-acid hover:bg-acid hover:text-black"
            >
              <span>{isOpen ? "collapse genome" : "inspect genome · 12 loci"}</span>
              <span>{isOpen ? "─" : "+"}</span>
            </button>

            {isOpen && (
              <div className="max-h-[280px] overflow-auto">
                <GeneStrand
                  dna={c.dna}
                  origins={{
                    aId: parentA.id,
                    aSym: parentA.symbol,
                    bId: parentB.id,
                    bSym: parentB.symbol
                  }}
                />
              </div>
            )}

            <DeployBlock
              child={c}
              dep={dep}
              onDeploy={() => runDeploy(c)}
            />
          </article>
        );
      })}
    </div>
  );
}

function InheritanceBar({
  fromA,
  fromB,
  mut,
  aSym,
  bSym,
  hue
}: {
  fromA: number;
  fromB: number;
  mut: number;
  aSym: string;
  bSym: string;
  hue: string;
}) {
  const total = Math.max(1, fromA + fromB + mut);
  const pa = Math.round((fromA / total) * 100);
  const pb = Math.round((fromB / total) * 100);
  const pm = Math.max(0, 100 - pa - pb);
  return (
    <div className="border border-acid/20 bg-black/30 p-2">
      <div className="mb-1 flex items-center justify-between text-[9.5px] uppercase tracking-[0.2em] text-acid/60">
        <span>inheritance map</span>
        <span className="text-acid/50">{fromA + fromB + mut} loci</span>
      </div>
      <div className="flex h-2 w-full overflow-hidden">
        <div style={{ width: `${pa}%`, background: ORIGIN_A, boxShadow: `0 0 8px ${ORIGIN_A}` }} title={`${pa}% from $${aSym}`} />
        <div style={{ width: `${pb}%`, background: ORIGIN_B, boxShadow: `0 0 8px ${ORIGIN_B}` }} title={`${pb}% from $${bSym}`} />
        <div style={{ width: `${pm}%`, background: hue, boxShadow: `0 0 8px ${hue}` }} title={`${pm}% mutation`} />
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[9.5px] tracking-[0.16em] text-bone/70">
        <span style={{ color: ORIGIN_A }}>A · ${aSym} {fromA}</span>
        <span style={{ color: ORIGIN_B }}>B · ${bSym} {fromB}</span>
        <span style={{ color: hue }}>MUT {mut}</span>
      </div>
    </div>
  );
}

function ExplainPanel({
  exp,
  aSym,
  bSym,
  hue
}: {
  exp: ExplainState;
  aSym: string;
  bSym: string;
  hue: string;
}) {
  if (exp.phase === "loading") {
    return (
      <div className="border border-plasma/30 bg-plasma/[0.04] p-3 text-[10.5px] text-plasma/80">
        <span className="reticle-pulse">●</span> qwen3-235b composing breakdown…
      </div>
    );
  }
  if (exp.phase === "error") {
    return (
      <div className="border border-blood/40 bg-blood/[0.06] p-3 text-[10.5px] text-blood/90">
        explain failed: {exp.msg}
      </div>
    );
  }
  if (exp.phase !== "done") return null;
  const d = exp.data;
  return (
    <div className="border border-plasma/25 bg-black/40 p-3 text-[11px] leading-snug text-bone/85">
      <div className="mb-2 flex items-center justify-between text-[9.5px] uppercase tracking-[0.2em]">
        <span className="text-plasma/80">plain-english breakdown</span>
        <span className="text-acid/50">via {exp.source}</span>
      </div>

      <ExplainSection label={`inherited · $${aSym}`} color={ORIGIN_A} items={d.inheritedFromA} />
      <ExplainSection label={`inherited · $${bSym}`} color={ORIGIN_B} items={d.inheritedFromB} />
      <ExplainSection label="mutations · novel traits" color={hue} items={d.mutations} />

      <div className="mt-2 border-t border-acid/10 pt-2">
        <div className="text-[9.5px] uppercase tracking-[0.2em] text-acid/60">why this name</div>
        <p className="mt-0.5 text-[11px] text-bone/85">{d.whyName}</p>
      </div>
      <div className="mt-2">
        <div className="text-[9.5px] uppercase tracking-[0.2em] text-acid/60">why this survival score</div>
        <p className="mt-0.5 text-[11px] text-bone/85">{d.whySurvival}</p>
      </div>

      {d.riskFlags && d.riskFlags.length > 0 && (
        <div className="mt-2 border border-blood/30 bg-blood/[0.05] p-2">
          <div className="text-[9.5px] uppercase tracking-[0.2em] text-blood">risk flags</div>
          <ul className="mt-0.5 space-y-0.5">
            {d.riskFlags.map((r, i) => (
              <li key={i} className="flex gap-2 text-[10.5px] text-blood/90">
                <span className="shrink-0">!</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ExplainSection({
  label,
  color,
  items
}: {
  label: string;
  color: string;
  items: string[];
}) {
  if (!items || items.length === 0) return null;
  return (
    <div className="mt-1.5">
      <div className="text-[9.5px] uppercase tracking-[0.2em]" style={{ color }}>{label}</div>
      <ul className="mt-0.5 space-y-0.5">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2 text-[10.5px] text-bone/85">
            <span className="shrink-0" style={{ color }}>▸</span>
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DeployBlock({
  child,
  dep,
  onDeploy
}: {
  child: ChildMeme;
  dep: DeployState;
  onDeploy: () => void;
}) {
  // Three steps the API always runs: nonce → sign → session. Render them as a
  // mini-timeline so the user sees the auth dance happen in real-ish time.
  const expectedSteps = ["four.meme nonce", "TEE wallet sign", "four.meme session"];
  const stepStatus = (name: string): "ok" | "fail" | "skipped" | "pending" | "running" => {
    if (dep.phase === "idle") return "pending";
    if (dep.phase === "running") return "running";
    const s = dep.steps.find((x) => x.step === name);
    return s?.status ?? "pending";
  };
  const stepDetail = (name: string) => {
    if (dep.phase !== "done") return undefined;
    return dep.steps.find((x) => x.step === name);
  };
  const headerLabel =
    dep.phase === "idle" ? "idle" :
    dep.phase === "running" ? "signing…" :
    dep.ok ? "auth ✓" : "auth ✗";
  const headerColor =
    dep.phase === "done" ? (dep.ok ? "#b8ff2b" : "#ff3355") :
    dep.phase === "running" ? "#ffcc00" : "#e8e6d3aa";

  return (
    <div className="mt-auto border border-acid/20 bg-black/40 p-2">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em]">
        <span className="text-acid/60">deploy → four.meme</span>
        <span style={{ color: headerColor }}>{headerLabel}</span>
      </div>

      <ol className="mt-1.5 space-y-0.5 text-[10px]">
        {expectedSteps.map((name, i) => {
          const st = stepStatus(name);
          const detail = stepDetail(name);
          const dot =
            st === "ok" ? "#b8ff2b" :
            st === "fail" ? "#ff3355" :
            st === "running" ? "#ffcc00" :
            st === "skipped" ? "#888" : "#444";
          const glyph = st === "ok" ? "✓" : st === "fail" ? "✗" : st === "running" ? "●" : st === "skipped" ? "·" : "○";
          return (
            <li key={name} className="flex items-center gap-2 text-bone/80">
              <span
                className={st === "running" ? "reticle-pulse" : ""}
                style={{ color: dot, textShadow: `0 0 6px ${dot}` }}
              >
                {glyph}
              </span>
              <span className="text-acid/70">step {String(i + 1).padStart(2, "0")}</span>
              <span className="text-bone/85">{name}</span>
              {detail?.detail && (
                <span className="ml-auto truncate font-mono text-[9.5px] text-acid/60" title={detail.detail}>
                  {truncMid(detail.detail, 22)}
                </span>
              )}
              {typeof detail?.ms === "number" && (
                <span className="text-[9px] text-acid/40">{detail.ms}ms</span>
              )}
            </li>
          );
        })}
      </ol>

      {dep.phase === "done" && dep.message && (
        <div
          className="mt-1.5 border-t pt-1.5 text-[10px] leading-snug"
          style={{ borderColor: dep.ok ? "#b8ff2b22" : "#ff335522", color: dep.ok ? "#b8ff2bcc" : "#ff3355cc" }}
        >
          {dep.message}
        </div>
      )}

      <div className="mt-2 flex gap-2">
        <button
          disabled={dep.phase === "running"}
          onClick={onDeploy}
          className="focusable flex-1 border px-2.5 py-2 text-[10.5px] font-bold uppercase tracking-[0.24em] transition-colors disabled:opacity-50"
          style={{
            borderColor: child.hue,
            color: child.hue,
            boxShadow: `0 0 18px ${child.hue}30, inset 0 0 10px ${child.hue}18`
          }}
        >
          {dep.phase === "running"
            ? "broadcasting…"
            : dep.phase === "done"
              ? (dep.ok ? "↻ re-run auth" : "↻ retry deploy")
              : "deploy → four.meme"}
        </button>
        <button
          onClick={() => navigator.clipboard?.writeText(JSON.stringify(child, null, 2))}
          className="focusable border border-acid/30 px-2.5 py-2 text-[10.5px] uppercase tracking-[0.22em] text-acid/80 hover:text-acid"
          title="copy JSON genome"
        >
          ⌞⌝
        </button>
      </div>
    </div>
  );
}

function truncMid(s: string, max: number): string {
  if (s.length <= max) return s;
  const head = Math.ceil((max - 1) / 2);
  const tail = Math.floor((max - 1) / 2);
  return s.slice(0, head) + "…" + s.slice(-tail);
}

function SurvivalMeter({ score, hue }: { score: number; hue: string }) {
  return (
    <div className="mt-2">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[9.5px] uppercase tracking-[0.2em] text-acid/60">survival probability</div>
          <div className="flex items-baseline gap-1">
            <span
              className="font-display text-[26px] font-bold leading-none"
              style={{ color: hue, textShadow: `0 0 10px ${hue}88` }}
            >
              {score}
            </span>
            <span className="text-[12px] text-acid/60">%</span>
          </div>
        </div>
        <Tier score={score} />
      </div>
      <div className="mt-1 h-1.5 w-full bg-ink-200">
        <div className="h-1.5" style={{ width: `${score}%`, background: hue, boxShadow: `0 0 10px ${hue}` }} />
      </div>
    </div>
  );
}

function Tier({ score }: { score: number }) {
  const t =
    score >= 85 ? { label: "S-GRADE", color: "#ff2bd6" } :
    score >= 70 ? { label: "A-GRADE", color: "#b8ff2b" } :
    score >= 55 ? { label: "B-GRADE", color: "#2bf0ff" } :
    score >= 35 ? { label: "C-GRADE", color: "#ffcc00" } :
    { label: "RISK-TIER", color: "#ff3355" };
  return (
    <span
      className="border px-1.5 py-[2px] text-[9px] font-bold uppercase tracking-[0.22em]"
      style={{ color: t.color, borderColor: t.color }}
    >
      {t.label}
    </span>
  );
}
