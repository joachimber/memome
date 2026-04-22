"use client";
import type { Token } from "@/lib/tokens";

type Props = {
  token: Token;
  selected?: false | "A" | "B";
  onClick?: () => void;
};

export function TokenCard({ token, selected, onClick }: Props) {
  const isA = selected === "A";
  const isB = selected === "B";
  const glowStyle: React.CSSProperties = selected
    ? {
        boxShadow: `0 0 0 1px ${token.hue}, 0 0 28px ${token.hue}60, inset 0 0 22px ${token.hue}20`
      }
    : {};
  return (
    <button
      onClick={onClick}
      style={glowStyle}
      className="lab-frame focusable group relative flex w-full flex-col gap-3 p-4 text-left transition-transform hover:-translate-y-0.5"
    >
      <span className="cross-tl text-acid/60" />
      <span className="cross-tr text-acid/60" />
      <span className="cross-bl text-acid/60" />
      <span className="cross-br text-acid/60" />

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Sigil char={token.sigil} hue={token.hue} />
          <div className="flex flex-col">
            <span className="font-display text-[15px] font-bold text-bone" style={{ color: token.hue }}>
              {token.name}
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-acid/60">
              ${token.symbol} · {token.chain}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 text-[10px]">
          <span className="text-acid/70">{formatMoney(token.mcap)} MC</span>
          <span className="text-acid/50">{formatMoney(token.volume24h)} 24h</span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        {Array.from({ length: 24 }).map((_, i) => {
          const hot = i < Math.round((token.genes.community.degenScore / 100) * 24);
          return (
            <span
              key={i}
              className="tick"
              style={{ color: hot ? token.hue : "#2a2a3a", opacity: hot ? 1 : 0.35, height: hot ? 12 : 8 }}
            />
          );
        })}
      </div>

      <p className="text-[11px] leading-snug text-bone/75">"{token.blurb}"</p>

      <div className="mt-1 flex flex-wrap gap-1 text-[9.5px] uppercase tracking-[0.18em]">
        {token.genes.community.chaininess.slice(0, 3).map((c) => (
          <span key={c} className="border border-acid/30 px-1.5 py-[2px] text-acid/80">{c}</span>
        ))}
      </div>

      {selected && (
        <div
          className={`absolute -top-2 -right-2 border px-1.5 py-0.5 text-[9px] uppercase tracking-[0.2em] ${
            isA ? "border-cyan bg-cyan/20 text-cyan" : "border-plasma bg-plasma/20 text-plasma"
          }`}
          style={{ boxShadow: isA ? "0 0 16px #2bf0ff80" : "0 0 16px #ff2bd680" }}
        >
          {isA ? "PARENT · A" : "PARENT · B"}
        </div>
      )}
    </button>
  );
}

function Sigil({ char, hue }: { char: string; hue: string }) {
  return (
    <div
      className="relative grid h-12 w-12 place-items-center"
      style={{
        background: `radial-gradient(circle at 50% 60%, ${hue}30, transparent 60%)`,
        boxShadow: `inset 0 0 0 1px ${hue}80, 0 0 18px ${hue}40`
      }}
    >
      <span className="font-han text-[22px] font-bold" style={{ color: hue, textShadow: `0 0 12px ${hue}88` }}>
        {char}
      </span>
      <span className="absolute -top-1 -left-1 h-2 w-2 border-l border-t" style={{ borderColor: hue }} />
      <span className="absolute -bottom-1 -right-1 h-2 w-2 border-r border-b" style={{ borderColor: hue }} />
    </div>
  );
}

function formatMoney(n: number) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toString();
}
