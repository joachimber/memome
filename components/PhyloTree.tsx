"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Token } from "@/lib/tokens";
import type { ChildMeme } from "@/lib/dna";

export type TreeEvent = {
  id: string;                  // child id
  ts: number;                  // timestamp
  parents: [string, string];   // token ids
  child: ChildMeme;
};

export type TreeNode = {
  id: string;
  type: "parent" | "child";
  label: string;
  sigil: string;
  hue: string;
  x: number;
  y: number;
  meta?: { survival?: number; ts?: number; symbol?: string };
};

type Edge = { from: string; to: string; hue: string };

type Props = {
  parents: Token[];
  events: TreeEvent[];
  onHover?: (id: string | null) => void;
  onSelect?: (id: string) => void;
};

export function PhyloTree({ parents, events, onSelect }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [dim, setDim] = useState({ w: 900, h: 540 });
  const [hover, setHover] = useState<string | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setDim({ w: Math.max(320, r.width), h: Math.max(420, r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { nodes, edges } = useMemo(() => layout(parents, events, dim.w, dim.h), [parents, events, dim]);

  return (
    <div
      ref={ref}
      className="relative h-[560px] w-full overflow-hidden border border-acid/30 bg-black/50"
      onWheel={(e) => {
        e.preventDefault();
        const next = Math.max(0.5, Math.min(2.2, zoom + (e.deltaY < 0 ? 0.08 : -0.08)));
        setZoom(next);
      }}
      onMouseDown={(e) => {
        const sx = e.clientX, sy = e.clientY, px = pan.x, py = pan.y;
        const move = (ev: MouseEvent) => setPan({ x: px + (ev.clientX - sx), y: py + (ev.clientY - sy) });
        const up = () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
        window.addEventListener("mousemove", move);
        window.addEventListener("mouseup", up);
      }}
    >
      <svg width={dim.w} height={dim.h} viewBox={`0 0 ${dim.w} ${dim.h}`} className="block">
        <defs>
          <pattern id="treeGrid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#b8ff2b" strokeOpacity="0.06" strokeWidth="0.5" />
          </pattern>
          <radialGradient id="bgVig" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#0a0a12" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.85" />
          </radialGradient>
          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <rect width={dim.w} height={dim.h} fill="url(#treeGrid)" />
        <rect width={dim.w} height={dim.h} fill="url(#bgVig)" />

        <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
          {edges.map((e, i) => {
            const f = nodes.find((n) => n.id === e.from);
            const t = nodes.find((n) => n.id === e.to);
            if (!f || !t) return null;
            const cx1 = f.x;
            const cy1 = (f.y + t.y) / 2;
            const cx2 = t.x;
            const cy2 = cy1;
            const active = hover === e.from || hover === e.to;
            return (
              <g key={i}>
                <path
                  d={`M${f.x},${f.y} C${cx1},${cy1} ${cx2},${cy2} ${t.x},${t.y}`}
                  fill="none"
                  stroke={e.hue}
                  strokeOpacity={active ? 0.95 : 0.45}
                  strokeWidth={active ? 1.6 : 1}
                  strokeDasharray="2 6"
                  className="dash-flow"
                />
              </g>
            );
          })}

          {nodes.map((n) => {
            const active = hover === n.id;
            const r = n.type === "parent" ? 22 : 17;
            return (
              <g
                key={n.id}
                transform={`translate(${n.x} ${n.y})`}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onClick={() => onSelect?.(n.id)}
                style={{ cursor: "pointer" }}
              >
                <circle r={r + 12} fill={n.hue} opacity={active ? 0.16 : 0.08} filter="url(#softGlow)" />
                <circle r={r} fill="#0a0a12" stroke={n.hue} strokeWidth={active ? 2 : 1} />
                <circle r={r - 4} fill="none" stroke={n.hue} strokeWidth="0.5" strokeDasharray="2 3" />
                <text
                  textAnchor="middle"
                  y={r / 4 + 2}
                  fontFamily="'Noto Sans SC', serif"
                  fontSize={r * 0.95}
                  fontWeight="900"
                  fill={n.hue}
                  style={{ filter: `drop-shadow(0 0 6px ${n.hue})` }}
                >
                  {n.sigil}
                </text>
                <text
                  textAnchor="middle"
                  y={r + 14}
                  fontSize="10"
                  fontFamily="monospace"
                  fill={n.hue}
                  opacity="0.9"
                >
                  {n.label}
                </text>
                {n.meta?.survival != null && (
                  <text textAnchor="middle" y={r + 26} fontSize="9" fontFamily="monospace" fill="#e8e6d3" opacity="0.7">
                    S:{n.meta.survival}%
                  </text>
                )}
                {n.type === "parent" && (
                  <g>
                    <circle r={r + 6} fill="none" stroke={n.hue} strokeOpacity={0.4} strokeDasharray="3 6" className="ring-orbit" />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-acid/70">
        <span>phylogeny · cross-breeding map</span>
        <span className="text-plasma reticle-pulse">●</span>
      </div>
      <div className="pointer-events-auto absolute right-3 top-3 flex gap-1 text-[10px]">
        <button onClick={() => setZoom((z) => Math.min(2.2, z + 0.15))} className="border border-acid/30 px-2 py-0.5 text-acid/80 hover:text-acid">+</button>
        <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))} className="border border-acid/30 px-2 py-0.5 text-acid/80 hover:text-acid">−</button>
        <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="border border-acid/30 px-2 py-0.5 text-acid/80 hover:text-acid">⊙</button>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-3 text-[9.5px] uppercase tracking-[0.2em] text-acid/60">
        <Legend hue="#b8ff2b" label="parent token" />
        <Legend hue="#ff2bd6" label="child meme" />
        <Legend hue="#2bf0ff" label="edge · crossover" />
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 text-[9.5px] uppercase tracking-[0.2em] text-acid/60">
        drag · scroll · click
      </div>
    </div>
  );
}

function Legend({ hue, label }: { hue: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="inline-block h-2 w-2" style={{ background: hue, boxShadow: `0 0 8px ${hue}` }} />
      <span>{label}</span>
    </span>
  );
}

function layout(parents: Token[], events: TreeEvent[], w: number, h: number) {
  const nodes: TreeNode[] = [];
  const edges: Edge[] = [];

  // Determine which parents actually appear in events — prioritize them,
  // but always show all parents of the current pool so the map never feels empty.
  const usedParents = new Set<string>();
  for (const ev of events) ev.parents.forEach((p) => usedParents.add(p));

  const ordered = [...parents].sort((a, b) => {
    const ua = usedParents.has(a.id) ? 0 : 1;
    const ub = usedParents.has(b.id) ? 0 : 1;
    return ua - ub || a.mcap - b.mcap;
  });

  const topY = 110;
  const spacing = Math.max(100, (w - 160) / Math.max(1, ordered.length));
  ordered.forEach((p, i) => {
    nodes.push({
      id: `P-${p.id}`,
      type: "parent",
      label: `$${p.symbol}`,
      sigil: p.sigil,
      hue: p.hue,
      x: 80 + i * spacing,
      y: topY,
      meta: { symbol: p.symbol }
    });
  });

  // Children fan out below. Multiple children from same breeding event cluster together.
  const rows = Math.ceil(events.length / 3);
  const rowH = Math.max(110, (h - 200) / Math.max(1, rows));
  events.forEach((ev, i) => {
    const row = Math.floor(i / 3);
    const col = i % 3;
    const y = topY + 180 + row * rowH;
    const x = 140 + col * ((w - 240) / 3) + (row % 2 ? 40 : 0);
    nodes.push({
      id: `C-${ev.id}`,
      type: "child",
      label: `$${ev.child.symbol}`,
      sigil: ev.child.sigil,
      hue: ev.child.hue,
      x,
      y,
      meta: { survival: ev.child.survival, ts: ev.ts }
    });
    edges.push({ from: `P-${ev.parents[0]}`, to: `C-${ev.id}`, hue: ev.child.hue });
    edges.push({ from: `P-${ev.parents[1]}`, to: `C-${ev.id}`, hue: ev.child.hue });
  });

  return { nodes, edges };
}
