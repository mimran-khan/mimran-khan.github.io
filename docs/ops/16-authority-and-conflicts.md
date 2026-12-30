# Authority hierarchy and known conflicts (IRONCLAD)

## Precedence

```
AGENTS.md hard rules
  > docs/ops/*.md
    > live repo source (astro/workflows/json)
      > docs/skills/write-series-article.md
        > chat / memory
```

## Conflict: skill §5 site updates are STALE

`docs/skills/write-series-article.md` historically told agents to hand-edit:

- `src/pages/index.astro` Published slider / Up Next
- `src/pages/series/demystifying-ai/index.astro` episode arrays
- previous episode teaser HTML
- `.series-tracker.json`
- `public/sitemap.xml` by hand

**Current truth (as of Dec 2026):**

| Concern | Correct action |
|---------|----------------|
| Homepage slider / Up Next | Update `src/data/episodes.json` only. `index.astro` imports it. |
| Series index listing | Driven by `episodes.json` (verify live `index.astro` before any hardcode) |
| Next episode teaser on article pages | Use `<NextEpisodeTeaser current={N} />` - do NOT hand-write Upcoming cards |
| Sitemap | On staging, run `node scripts/generate-sitemap.mjs` (needs `manifest.json`). Release workflow regenerates it. Do not hand-edit on public as primary path. |
| `.series-tracker.json` | gitignored local planner only - optional, never required for release |

Skill checklist items that say "Homepage Published slider updated" / "Tracker JSON" / "Sitemap updated" by hand are **satisfied by episodes.json + release sitemap step**, not by editing those files.

## Conflict: Mac absolute paths

Any path like `$HOME/Documents/...` in older notes is an **example from one machine**. On a new machine:

```bash
export SITE_STAGING="$HOME/Documents/site-staging"   # or wherever you cloned
export SITE_PUBLIC="$HOME/Documents/mimran-khan.github.io"
cd "$SITE_STAGING"
```

Never refuse to work because the absolute path differs.

## Conflict: public-only clone

Public repo deliberately lacks:

- `manifest.json`
- `scheduled-release.yml`, `linkedin-post.yml`, `emergency-release.yml`, `keepalive.yml`

If you only cloned public, you **cannot** run or fully reason about release/LinkedIn automation. Clone staging too.

## Conflict: OG fallback filenames

- `BaseHead.astro` default prop historically: `/og-image.svg`
- Ops/notes also require `/og-default.png` present
- **Episodes must pass explicit** `image="/og-series-epNN-slug.png"`
- Keep **both** `public/og-image.svg` and `public/og-default.png` in the tree if present; never delete fallbacks

## Conflict: EP72 "series closes" copy vs future episodes

EP72 article CTA says the series closes. That is **page copy**, not a hard stop on the pipeline. Future episodes (EP73+) are allowed when the user requests them. See `docs/ops/17-series-status-and-backlog.md`.

## Conflict: category color class variants

Some episodes use `bg-cyan/10`, others `bg-cyan-500/10`. When editing, **match the nearest same-category published episode**, not a random variant.
