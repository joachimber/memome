# PR: Add `memome-breeder` to purrfect-skills vendor registry

This doc holds the exact PR body + registry entry to add `memome-breeder` to
`Pieverse-Eng/purrfect-skills`. Used when opening the PR against upstream.

---

## Target repo

`https://github.com/Pieverse-Eng/purrfect-skills`

## Branch

`add-memome-breeder` (off `main`)

## Changes

Two files:

1. **`vendor-skills-registry.json`** — add a new provider entry pointing to
   the memome repo, pinned to a commit hash.
2. **`memome-breeder/SKILL.md`** (created by running `scripts/sync-official-skills.sh --provider memome --apply`) — the synced skill file.

## Registry entry to add

Append to the `providers` array in `vendor-skills-registry.json`:

```json
{
  "id": "memome",
  "repo": "https://github.com/joachimber/memome.git",
  "commit": "d5eb28086b201b3292ccd7ea982aeb1f8dffa531",
  "notes": "Genetic recombination for four.meme tokens. Takes two parent tokens, extracts a 4-chromosome genome, performs dominance-weighted crossover + bounded mutation, and hands off to fourmeme create-token (TEE-signed) for deploy. BSC only.",
  "skills": [
    {
      "name": "memome-breeder",
      "upstreamPath": "skills/memome-breeder/SKILL.md",
      "targetPath": "memome-breeder/SKILL.md"
    }
  ]
}
```

Commit hash is pinned to `d5eb28086b201b3292ccd7ea982aeb1f8dffa531` — the
initial commit of `joachimber/memome`.

## PR title

```
Add memome-breeder — genetic recombination skill for four.meme
```

## PR body

```markdown
## Summary

Adds a new skill — **`memome-breeder`** — that performs genetic recombination
on two four.meme tokens and produces deployable child tokens. Sits as a sibling
of the existing `fourmeme` skill under the `onchain` router and hands off to
`purr fourmeme create-token --execute` for the actual deploy.

Built for the **Four.meme AI Sprint** hackathon, specifically Pieverse's
Purrfect Claw Web3 Skills bounty.

## Why this skill belongs in the registry

1. **Uses the TEE wallet.** Login challenge signing goes through
   `purr wallet sign`, create-token execution goes through
   `purr fourmeme create-token --execute`. Private keys never leave the enclave.
2. **Four.meme-native.** Specifically designed for BSC four.meme tokens — reads
   parent data via DexScreener, deploys via four.meme, inherits chain scope and
   mandatory rules from the existing `fourmeme` skill.
3. **Novel primitive.** Gene extraction + crossover + mutation + survival score
   is not in any existing skill. Opens up a new intent class ("breed X with Y")
   that agents can now route natively.
4. **Fully documented.** 200-line SKILL.md with intent routing, gene model,
   crossover math, survival formula, TEE handoff, failure modes, and a
   reference implementation (Next.js app) linked from the skill.

## Files changed

- `vendor-skills-registry.json` — new provider entry for `joachimber/memome`
- `memome-breeder/SKILL.md` — synced from upstream via
  `scripts/sync-official-skills.sh --provider memome --apply`

## Verification

```bash
scripts/sync-official-skills.sh --provider memome --check
# Expected: CHECK OK: no drift (1 provider(s), 1 file(s))
```

## Upstream reference

- Repo: https://github.com/joachimber/memome
- Skill file: https://github.com/joachimber/memome/blob/main/skills/memome-breeder/SKILL.md
- Live demo: [Vercel URL once deployed]
- Deploy route (TEE integration): https://github.com/joachimber/memome/blob/main/app/api/deploy/route.ts
- Gene model: https://github.com/joachimber/memome/blob/main/lib/dna.ts

## Hackathon

Four.meme AI Sprint · DoraHacks · Purrfect Claw Web3 Skills bounty.
```

## Execution steps (once joachimber's gh is authenticated)

```bash
# 1. fork upstream under joachimber
gh repo fork Pieverse-Eng/purrfect-skills --clone=true
cd purrfect-skills

# 2. branch
git checkout -b add-memome-breeder

# 3. add registry entry — edit vendor-skills-registry.json with the JSON block above
#    (replace <INITIAL_COMMIT_HASH> with the actual commit from `git rev-parse HEAD` in memome)

# 4. sync to pull in SKILL.md
scripts/sync-official-skills.sh --provider memome --apply

# 5. verify no drift
scripts/sync-official-skills.sh --provider memome --check

# 6. commit + push + open PR
git add vendor-skills-registry.json memome-breeder/
git commit -m "Add memome-breeder — genetic recombination for four.meme"
git push -u origin add-memome-breeder
gh pr create --title "Add memome-breeder — genetic recombination skill for four.meme" \
  --body-file ../memome/docs/PURRFECT_SKILLS_PR.md  # edit to just paste the body section
```
