"use client";
import { useEffect, useMemo, useState } from "react";
import { TOKENS as MOCK_TOKENS, type Token } from "@/lib/tokens";
import { HeaderBar } from "@/components/HeaderBar";
import { PhyloTree, type TreeEvent } from "@/components/PhyloTree";

const LS_KEY = "memome.events.v1";

export default function TreePage() {
  const [events, setEvents] = useState<TreeEvent[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [tokens, setTokens] = useState<Token[]>(MOCK_TOKENS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) setEvents(JSON.parse(raw));
    } catch {}
  }, []);

  // pull live BSC tokens so node labels match the lab page
  useEffect(() => {
    let cancelled = false;
    fetch("/api/tokens")
      .then((r) => r.json())
      .then((j) => {
        if (cancelled || !Array.isArray(j.tokens) || j.tokens.length === 0) return;
        setTokens(j.tokens as Token[]);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const stats = useMemo(() => {
    const total = events.length;
    const avgSurv = total ? Math.round(events.reduce((a, e) => a + e.child.survival, 0) / total) : 0;
    const top = [...events].sort((a, b) => b.child.survival - a.child.survival)[0];
    const parentUse = new Map<string, number>();
    for (const e of events) e.parents.forEach((p) => parentUse.set(p, (parentUse.get(p) || 0) + 1));
    const popular = [...parentUse.entries()].sort((a, b) => b[1] - a[1])[0];
    return { total, avgSurv, top, popular };
  }, [events]);

  const detail = events.find((e) => `C-${e.id}` === selected);

  return (
    <main className="min-h-screen">
      <HeaderBar />
      <section className="mx-auto max-w-[1400px] px-5 py-10">
        <header className="mb-5 border-b border-acid/25 pb-3">
          <div className="text-[10px] uppercase tracking-[0.28em] text-acid/60">§ 05 · phylogeny archive</div>
          <h1 className="mt-1 font-display text-4xl font-bold text-bone">
            lineage map <span className="font-han text-3xl text-plasma glow-plasma">谱系</span>
          </h1>
          <p className="mt-2 max-w-2xl text-[12px] text-bone/70">
            every crossbreed performed in this chamber is recorded as a node. the deeper the tree, the further memes drift from
            their parental origin.
          </p>
        </header>

        <div className="mb-4 grid grid-cols-2 gap-px border-l border-t border-acid/30 sm:grid-cols-4">
          <Stat k="crossbreeds" v={stats.total.toString()} />
          <Stat k="avg survival" v={`${stats.avgSurv}%`} />
          <Stat k="top child" v={stats.top ? `$${stats.top.child.symbol}` : "—"} />
          <Stat k="most-bred parent" v={stats.popular ? tokens.find(t => t.id === stats.popular![0])?.symbol ?? "—" : "—"} />
        </div>

        <PhyloTree parents={tokens} events={events} onSelect={setSelected} />

        {detail && (
          <div className="mt-4 lab-frame relative p-4" style={{ borderColor: `${detail.child.hue}55` }}>
            <span className="cross-tl" style={{ color: detail.child.hue }} />
            <span className="cross-tr" style={{ color: detail.child.hue }} />
            <span className="cross-bl" style={{ color: detail.child.hue }} />
            <span className="cross-br" style={{ color: detail.child.hue }} />
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-acid/60">node detail</div>
                <h3 className="font-display text-2xl font-bold" style={{ color: detail.child.hue }}>
                  {detail.child.name} <span className="text-acid/60 text-sm">${detail.child.symbol}</span>
                </h3>
                <p className="mt-2 max-w-3xl text-[12px] text-bone/80">{detail.child.lore}</p>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-[0.22em] text-acid/60">survival</div>
                <div className="font-display text-3xl font-bold" style={{ color: detail.child.hue }}>{detail.child.survival}%</div>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="border-b border-r border-acid/30 p-3">
      <div className="text-[10px] uppercase tracking-[0.22em] text-acid/60">{k}</div>
      <div className="mt-1 font-display text-2xl font-bold text-acid glow-acid">{v}</div>
    </div>
  );
}
