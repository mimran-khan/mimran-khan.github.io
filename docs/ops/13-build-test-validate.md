# Build, test, validate (exact gates)

## Commands

```bash
npm ci                 # clean install from package-lock
npm run dev            # astro dev (local)
npm run build          # astro check && astro build  <-- REQUIRED before push
npm run preview        # preview dist
node scripts/generate-sitemap.mjs   # staging only (needs manifest.json)
```

Node version: **20** (CI).

## Episode branch validation checklist (run before push)

```bash
EP=73
SLUG=your-slug
NN=$(printf '%02d' $EP)

test -f src/pages/series/demystifying-ai/${SLUG}.astro || echo FAIL astro
test -f public/series/ep${NN}-${SLUG}.png || echo FAIL hero
test -f public/og-series-ep${NN}-${SLUG}.png || echo FAIL og
test -f src/data/episodes.json || echo FAIL episodes.json
test ! -d articles || echo FAIL articles dir
test ! -d images || echo FAIL images dir

sips -g pixelWidth -g pixelHeight public/series/ep${NN}-${SLUG}.png
# expect 1024 x 682
sips -g pixelWidth -g pixelHeight public/og-series-ep${NN}-${SLUG}.png
# expect 1200 x 630

rg -n '—|–' src/pages/series/demystifying-ai/${SLUG}.astro && echo FAIL dashes || echo OK dashes

npm run build
```

## Content validation sweep

```bash
# category leakage on unpublished teasers should not show Hot Topic/Research/New Release labels
# publishedDate in BaseLayout must match visible date and release_date
# LinkedIn URL must include trailing slash
rg -n 'linkedin.com/in/mohdimran-khan' src/pages/series/demystifying-ai/${SLUG}.astro
```

## CI-equivalent release-clean validation

Already encoded in scheduled-release.yml: `npm ci && npx astro build` on stripped tree.

## Local preview for user review

```bash
npm run dev
# open episode: http://localhost:4321/series/demystifying-ai/${SLUG}
```

Show user before pushing release branches when writing new episodes.

## Astro build.format

`astro.config.mjs` sets `build.format: 'file'` and `site: https://mimran-khan.github.io`.
