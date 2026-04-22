"use client";

import { useEffect, useState, useId } from "react";

type Props = {
  width?: number;
  height?: number;
  speed?: number; // 1.0 default
  colors?: [string, string];
  rungs?: number;
  showLabels?: boolean;
};

const PAIRS = [
  ["A", "T"],
  ["T", "A"],
  ["G", "C"],
  ["C", "G"]
] as const;

export function DNAHelix({
  width = 260,
  height = 360,
  speed = 1,
  colors = ["#b8ff2b", "#ff2bd6"],
  rungs = 18,
  showLabels = true
}: Props) {
  const [mounted, setMounted] = useState(false);
  const id = useId().replace(/[:]/g, "");
  useEffect(() => setMounted(true), []);

  const mid = width / 2;
  const amp = width * 0.30;
  const steps = 80;

  // Two intertwined sinusoidal strands with depth (z) for size/opacity modulation
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const y = t * height;
    const phase = t * Math.PI * 4;        // 2 full turns over the helix length
    const zA = Math.cos(phase);            // -1 (back) .. 1 (front)
    const zB = Math.cos(phase + Math.PI);
    return {
      a: { x: mid + Math.sin(phase) * amp, y, z: zA },
      b: { x: mid + Math.sin(phase + Math.PI) * amp, y, z: zB }
    };
  });

  // Build path string with quadratic smoothing
  const toPath = (key: "a" | "b") => {
    let d = `M${pts[0][key].x.toFixed(2)},${pts[0][key].y.toFixed(2)}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` L${pts[i][key].x.toFixed(2)},${pts[i][key].y.toFixed(2)}`;
    }
    return d;
  };

  const rungIdx = Array.from({ length: rungs }, (_, i) => Math.floor(((i + 0.5) / rungs) * steps));

  if (!mounted) {
    return (
      <div
        style={{ width, height }}
        className="grid place-items-center border border-acid/20 text-[10px] uppercase tracking-[0.2em] text-acid/40"
      >
        helix ▸ warming up
      </div>
    );
  }

  return (
    <div className="relative" style={{ width, height }}>
      {/* Scanning beam — pure CSS */}
      <div
        className="pointer-events-none absolute inset-x-0 z-10 h-[44px] opacity-90"
        style={{
          background: `linear-gradient(to bottom, transparent 0%, ${colors[0]}28 38%, ${colors[0]}88 50%, ${colors[0]}28 62%, transparent 100%)`,
          mixBlendMode: "screen",
          animation: `helixScan_${id} 5.5s linear infinite`
        }}
      />
      <style>{`
        @keyframes helixScan_${id} {
          0%   { transform: translateY(-50px); opacity: 0; }
          15%  { opacity: 1; }
          85%  { opacity: 1; }
          100% { transform: translateY(${height}px); opacity: 0; }
        }
      `}</style>

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block helix-sway absolute inset-0"
        aria-hidden
      >
        <defs>
          <linearGradient id={`hA_${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={colors[0]} stopOpacity="0" />
            <stop offset="14%" stopColor={colors[0]} stopOpacity="1" />
            <stop offset="86%" stopColor={colors[0]} stopOpacity="1" />
            <stop offset="100%" stopColor={colors[0]} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`hB_${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={colors[1]} stopOpacity="0" />
            <stop offset="14%" stopColor={colors[1]} stopOpacity="1" />
            <stop offset="86%" stopColor={colors[1]} stopOpacity="1" />
            <stop offset="100%" stopColor={colors[1]} stopOpacity="0" />
          </linearGradient>
          <filter id={`glow_${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id={`bead_${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="40%" stopColor={colors[0]} stopOpacity="0.95" />
            <stop offset="100%" stopColor={colors[0]} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`beadB_${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="40%" stopColor={colors[1]} stopOpacity="0.95" />
            <stop offset="100%" stopColor={colors[1]} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* spine glow */}
        <g filter={`url(#glow_${id})`} opacity="0.55">
          <path d={toPath("a")} stroke={`url(#hA_${id})`} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d={toPath("b")} stroke={`url(#hB_${id})`} strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>

        {/* spine sharp + dashed flow */}
        <path d={toPath("a")} stroke={colors[0]} strokeWidth="1.1" fill="none" strokeOpacity="0.95" strokeLinecap="round" />
        <path d={toPath("b")} stroke={colors[1]} strokeWidth="1.1" fill="none" strokeOpacity="0.95" strokeLinecap="round" />
        <path d={toPath("a")} stroke={colors[0]} strokeWidth="0.7" fill="none" className="dash-flow" strokeOpacity="0.85" />
        <path
          d={toPath("b")}
          stroke={colors[1]}
          strokeWidth="0.7"
          fill="none"
          className="dash-flow"
          strokeOpacity="0.85"
          style={{ animationDirection: "reverse" }}
        />

        {/* rungs (base pairs) */}
        {rungIdx.map((idx, i) => {
          const a = pts[idx].a;
          const b = pts[idx].b;
          // depth-based modulation (front rungs brighter/larger)
          const depth = (a.z + 1) / 2; // 0..1
          const w = 0.5 + depth * 1.2;
          const op = 0.18 + depth * 0.65;
          const radF = 1.6 + depth * 1.8;     // front bead
          const radB = 1.6 + (1 - depth) * 1.8;
          const showLetters = showLabels && i % 2 === 0 && depth > 0.55;
          const pair = PAIRS[i % PAIRS.length];
          // pair line: subtle dashed, brighter front
          return (
            <g key={i}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#e8e6d3"
                strokeOpacity={op * 0.55}
                strokeWidth={w}
                strokeDasharray={depth > 0.6 ? undefined : "1.5 2"}
              />
              {/* beads */}
              <circle cx={a.x} cy={a.y} r={radF + 1.5} fill={`url(#bead_${id})`} opacity={op} />
              <circle cx={b.x} cy={b.y} r={radB + 1.5} fill={`url(#beadB_${id})`} opacity={op} />
              <circle cx={a.x} cy={a.y} r={radF * 0.55} fill={colors[0]} />
              <circle cx={b.x} cy={b.y} r={radB * 0.55} fill={colors[1]} />
              {showLetters && (
                <>
                  <text
                    x={a.x + (a.x < mid ? -8 : 8)}
                    y={a.y + 3}
                    textAnchor={a.x < mid ? "end" : "start"}
                    fontSize="8"
                    fontFamily="JetBrains Mono, monospace"
                    fill={colors[0]}
                    opacity="0.85"
                  >
                    {pair[0]}
                  </text>
                  <text
                    x={b.x + (b.x < mid ? -8 : 8)}
                    y={b.y + 3}
                    textAnchor={b.x < mid ? "end" : "start"}
                    fontSize="8"
                    fontFamily="JetBrains Mono, monospace"
                    fill={colors[1]}
                    opacity="0.85"
                  >
                    {pair[1]}
                  </text>
                </>
              )}
            </g>
          );
        })}

        {/* bottom hash */}
        {showLabels && (
          <g>
            {Array.from({ length: 6 }).map((_, i) => (
              <line
                key={i}
                x1={mid - 26 + i * 10}
                y1={height - 6}
                x2={mid - 26 + i * 10}
                y2={height - 1}
                stroke={colors[0]}
                strokeOpacity="0.4"
                strokeWidth="0.6"
              />
            ))}
            <text x={mid} y={height - 12} textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono, monospace" fill={colors[0]} opacity="0.6">
              CHR-01 ▸ 5'→3'
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
