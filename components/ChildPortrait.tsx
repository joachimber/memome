"use client";
import type { ChildMeme } from "@/lib/dna";

// SVG fallback portrait. If image url present, show it. Otherwise render a
// generative "lab sample" portrait composed from the child's palette & sigil.

export function ChildPortrait({ child, imageUrl, size = 240 }: { child: ChildMeme; imageUrl?: string | null; size?: number }) {
  if (imageUrl) {
    return (
      <div
        className="relative overflow-hidden"
        style={{ width: size, height: size, boxShadow: `0 0 32px ${child.hue}44, inset 0 0 0 1px ${child.hue}aa` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={child.name} className="h-full w-full object-cover" style={{ filter: "contrast(1.05) saturate(1.1)" }} />
        <Reticle hue={child.hue} label={child.symbol} />
      </div>
    );
  }
  return (
    <div
      className="relative overflow-hidden"
      style={{ width: size, height: size, background: "#05050a", boxShadow: `0 0 32px ${child.hue}44, inset 0 0 0 1px ${child.hue}aa` }}
    >
      <GenerativeSigil child={child} size={size} />
      <Reticle hue={child.hue} label={child.symbol} />
    </div>
  );
}

function GenerativeSigil({ child, size }: { child: ChildMeme; size: number }) {
  const cx = size / 2;
  const cy = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <radialGradient id={`g-${child.id}`} cx="50%" cy="55%" r="70%">
          <stop offset="0%" stopColor={child.palette[0]} stopOpacity="0.65" />
          <stop offset="40%" stopColor={child.palette[2]} stopOpacity="0.18" />
          <stop offset="100%" stopColor="#000" stopOpacity="1" />
        </radialGradient>
        <pattern id={`dots-${child.id}`} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.7" fill={child.palette[0]} opacity="0.18" />
        </pattern>
      </defs>
      <rect width={size} height={size} fill="#05050a" />
      <rect width={size} height={size} fill={`url(#dots-${child.id})`} />
      <rect width={size} height={size} fill={`url(#g-${child.id})`} />

      {/* orbit rings */}
      {[0.32, 0.44, 0.56].map((r, i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={size * r} fill="none" stroke={child.hue} strokeOpacity={0.28 - i * 0.06} strokeDasharray="2 4" />
        </g>
      ))}

      {/* sigil */}
      <text x={cx} y={cy + size * 0.1} textAnchor="middle" fontSize={size * 0.5} fontFamily="'Noto Sans SC', serif" fontWeight="900" fill={child.hue}
        style={{ filter: `drop-shadow(0 0 12px ${child.hue})` }}>
        {child.sigil}
      </text>

      {/* corner data */}
      <text x={8} y={14} fontSize="9" fontFamily="monospace" fill={child.hue}>{child.id}</text>
      <text x={size - 8} y={14} textAnchor="end" fontSize="9" fontFamily="monospace" fill={child.hue}>{child.symbol}</text>
      <text x={8} y={size - 6} fontSize="8" fontFamily="monospace" fill={child.palette[2]}>MEMOME / SAMPLE</text>
      <text x={size - 8} y={size - 6} textAnchor="end" fontSize="8" fontFamily="monospace" fill={child.palette[2]}>{new Date().toISOString().slice(0, 10)}</text>
    </svg>
  );
}

function Reticle({ hue, label }: { hue: string; label: string }) {
  return (
    <>
      <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l border-t" style={{ borderColor: hue }} />
      <span className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r border-t" style={{ borderColor: hue }} />
      <span className="pointer-events-none absolute left-2 bottom-2 h-3 w-3 border-l border-b" style={{ borderColor: hue }} />
      <span className="pointer-events-none absolute right-2 bottom-2 h-3 w-3 border-r border-b" style={{ borderColor: hue }} />
      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px]" style={{ background: hue, opacity: 0.22 }} />
      <span className="pointer-events-none absolute inset-y-0 left-1/2 w-[1px]" style={{ background: hue, opacity: 0.22 }} />
      <span className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 text-[9px] font-bold tracking-[0.3em]" style={{ color: hue }}>
        {label}
      </span>
    </>
  );
}
