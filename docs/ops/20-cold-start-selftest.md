# Cold-start self-test (IRONCLAD)

## Purpose

Prove the docs pack + key repo invariants are consistent on **this machine** before an agent starts building.

## Command

From staging or public clone root:

```bash
node scripts/docs-selftest.mjs
```

- Exit `0` + `PASS` = OK to proceed
- Exit `1` + `FAIL` = fix listed items before editing product code
- `warnings:` on public clones are expected (staging-only checks skipped)

## What it checks

- Required `AGENTS.md` / `docs/ops/*` / examples / skill files exist
- Authority hierarchy present in `AGENTS.md`
- No Mac-absolute `/Users/predatorroxy...` paths in docs
- Skill does not instruct hand-editing homepage slider
- `episodes.json`, `NextEpisodeTeaser`, EP01 reference image, OG fallbacks exist
- On staging: manifest + scheduled-release keep `AGENTS.md`/`docs/`, strip staging workflows
- Episode template includes ShareButtons + NextEpisodeTeaser

## When to run

1. First action on a new machine after `npm ci`
2. After any docs/ops edit (same commit)
3. Before claiming ironclad / before large episode batches

## Maintenance

If you add a new mandatory doc file, append it to the `requiredDocs` array in `scripts/docs-selftest.mjs` and to `docs/ops/00-read-order.md` + `AGENTS.md` section 1.
