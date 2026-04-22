"use client";
import Link from "next/link";
import { useState } from "react";

export function HeaderBar() {
  return (
    <header className="relative z-20 border-b border-acid/30 bg-ink-50/70 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-3 text-[11px] uppercase tracking-[0.16em]">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 text-acid glow-acid">
            <span className="font-display text-xl font-bold leading-none">MEMOME</span>
            <span className="font-han text-xl font-bold leading-none text-plasma glow-plasma">殖</span>
          </Link>
          <span className="hidden md:inline text-acid/60">meme genetics lab ／ mainnet simulator</span>
        </div>
        <nav className="flex items-center gap-4 text-acid/75">
          <Link href="/" className="hover:text-acid">/lab</Link>
          <Link href="/tree" className="hover:text-acid">/tree</Link>
          <Link href="/codex" className="hover:text-acid">/codex</Link>
          <span className="hidden md:inline text-cyan glow-cyan">bsc · four.meme</span>
          <WalletPill />
          <span className="kbd">v0.2.0</span>
        </nav>
      </div>
      <TickerStrip />
    </header>
  );
}

function WalletPill() {
  const addr = process.env.NEXT_PUBLIC_PURR_WALLET || "";
  const [copied, setCopied] = useState(false);
  if (!addr) return null;
  const short = `${addr.slice(0, 6)}…${addr.slice(-4)}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(addr);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={copy}
      title={`PurrfectClaw TEE wallet · ${addr}`}
      className="hidden md:inline-flex items-center gap-1.5 border border-plasma/50 px-2 py-1 text-[10px] tracking-[0.18em] text-plasma transition-colors hover:bg-plasma/10"
    >
      <span
        className="inline-block h-1.5 w-1.5 animate-pulse_soft"
        style={{ background: "#ff2bd6", boxShadow: "0 0 8px #ff2bd6" }}
      />
      <span className="font-mono normal-case">purr ▸ {copied ? "copied" : short}</span>
    </button>
  );
}

function TickerStrip() {
  const items = [
    "EXPERIMENT #00421 ACTIVE",
    "GENE POOL: 13 PARENTS",
    "FLUX-DEV PIPELINE: ONLINE",
    "LINEAGE NODES: PERSISTED",
    "MUTATION DRIFT +3.1%",
    "CROSSOVER QUEUE: 000",
    "VENICE INFERENCE: NOMINAL",
    "OBSERVER UPLINK: SECURE",
    "HALF-LIFE MODEL v4",
    "FEAR INDEX 74",
    "CN PRIMETIME 14:00 UTC",
    "RUG-RESISTANT INDEX +0.12"
  ];
  const line = items.join("   ◇   ");
  return (
    <div className="marquee-wrap border-t border-acid/20 bg-black/30 text-[10px] text-acid/70">
      <div className="marquee-track animate-marquee py-1.5">
        <span>{line}</span>
        <span>{line}</span>
      </div>
    </div>
  );
}
