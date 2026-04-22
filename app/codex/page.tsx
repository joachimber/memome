"use client";
import { HeaderBar } from "@/components/HeaderBar";

export default function CodexPage() {
  const sections = [
    {
      h: "01 · chromosomes",
      body: [
        ["VIS", "visual genes — palette, motif, render style. drives the Flux portrait.", "#b8ff2b"],
        ["NAR", "narrative genes — lore, in-jokes, target archetype. drives the lore copy.", "#ff2bd6"],
        ["TIM", "timing genes — peak hour + half-life. predicts pump shape and survival.", "#2bf0ff"],
        ["COM", "community genes — cohort tags, degen score. drives reach and resilience.", "#ffcc00"]
      ]
    }
  ];

  return (
    <main className="min-h-screen">
      <HeaderBar />
      <section className="mx-auto max-w-[980px] px-5 py-12">
        <div className="text-[10px] uppercase tracking-[0.28em] text-acid/60">§ codex</div>
        <h1 className="font-display text-4xl font-bold text-bone">
          memome / scientific notes <span className="font-han text-3xl text-plasma glow-plasma">手册</span>
        </h1>
        <p className="mt-3 max-w-2xl text-[12.5px] text-bone/70">
          opinionated, not academic. every meme has DNA. memome makes that DNA explicit, then breeds it. four chromosomes,
          probabilistic dominance, drift-tunable mutation.
        </p>

        {sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="border-b border-acid/25 pb-2 font-display text-xl font-bold uppercase tracking-[0.18em] text-acid">{s.h}</h2>
            <div className="mt-3 grid gap-2">
              {s.body.map(([code, desc, hue]) => (
                <div key={code} className="lab-frame flex items-start gap-3 p-3" style={{ borderLeft: `3px solid ${hue}` }}>
                  <span className="font-display text-2xl font-bold" style={{ color: hue, textShadow: `0 0 8px ${hue}88` }}>{code}</span>
                  <p className="text-[12px] text-bone/85">{desc}</p>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className="mt-10">
          <h2 className="border-b border-acid/25 pb-2 font-display text-xl font-bold uppercase tracking-[0.18em] text-acid">02 · operations</h2>
          <ul className="mt-3 space-y-2 text-[12px] text-bone/85">
            <li>
              <span className="text-acid">extractDNA</span> — converts a Four.meme token into a 16–24 gene strand with per-locus dominance.
            </li>
            <li>
              <span className="text-acid">crossover</span> — interleaves parental alleles per chromosome, weighted by dominance ratio.
            </li>
            <li>
              <span className="text-acid">mutate</span> — replaces traits from a curated mutation pool at rate ρ; ρ scales per child for novelty diversity.
            </li>
            <li>
              <span className="text-acid">survivalScore</span> — composite of (avg degen × 0.25) + (max half-life ÷ 10) + log10(MC product) − mutation_penalty + noise.
            </li>
            <li>
              <span className="text-acid">flux synthesis</span> — venice flux-dev renders the phenotype from gene-derived prompt.
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="border-b border-acid/25 pb-2 font-display text-xl font-bold uppercase tracking-[0.18em] text-acid">03 · why this exists</h2>
          <p className="mt-3 text-[12.5px] text-bone/85 leading-relaxed">
            meme launches are the cheapest and most-watched experiments in crypto. the bottleneck is creative — fresh memes
            that still rhyme with prior winners. memome treats the existing pool as a gene bank and offers crossbreeds as
            structured creative leverage. less doomscrolling. more progeny.
          </p>
        </section>
      </section>
    </main>
  );
}
