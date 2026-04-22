import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MEMOME · meme genetics laboratory",
  description:
    "Splice two Four.meme tokens. Extract DNA, crossover, mutate. Breed 3 children with survival scores and Flux-rendered portraits.",
  openGraph: {
    title: "MEMOME — Meme Genetics Lab",
    description: "Breed Four.meme tokens. Extract DNA. Crossover. Mutate. Watch the phylogenetic tree grow.",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="crt">
      <body className="scanlines noise min-h-screen antialiased">{children}</body>
    </html>
  );
}
