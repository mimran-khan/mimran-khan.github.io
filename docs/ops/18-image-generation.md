# Hero + OG image generation (IRONCLAD)

## Required outputs

| Asset | Repo path | Exact pixels |
|-------|-----------|--------------|
| Hero | `public/series/ep{NN}-{slug}.png` | 1024 x 682 |
| OG | `public/og-series-ep{NN}-{slug}.png` | 1200 x 630 |

`{NN}` = zero-padded 2-digit episode number.

## Style reference (always)

Repo-relative reference (portable):

```
public/series/ep01-deep-agents.png
```

Composition mandatory (match EP01):

1. Background `#0d1117`
2. Left ~40%: large bold white title
3. Right ~60%: green `#3fb950` isometric / technical visual with hub-and-spoke badges
4. Bottom-left green mono: `Demystifying AI in 5 Minutes | Episode {NN}`
5. Bottom-left corner gray mono: globe + `mimran-khan.github.io`

## Tool-agnostic production recipe

Any of these is fine if the final pixels + composition match:

### A) Cursor / agent image tool

Pass `reference_image_paths` including `public/series/ep01-deep-agents.png` (absolute path resolved from your clone root). Generate near-target aspect, then resize with `sips` / ImageMagick.

### B) External generator (Midjourney, Flux, etc.)

Prompt must include: dark `#0d1117` developer aesthetic, left title / right green isometric diagram, byline text exactly as above. Export PNG, then resize.

### C) Reuse + edit prior episode art

Only if user allows; still resize to exact dimensions and update title/byline text.

## Resize + verify (macOS)

```bash
NN=$(printf '%02d' "$EP")
sips -z 682 1024 "$SRC_HERO" --out "public/series/ep${NN}-${SLUG}.png"
sips -z 630 1200 "$SRC_OG" --out "public/og-series-ep${NN}-${SLUG}.png"
sips -g pixelWidth -g pixelHeight "public/series/ep${NN}-${SLUG}.png"
sips -g pixelWidth -g pixelHeight "public/og-series-ep${NN}-${SLUG}.png"
```

## Resize + verify (Linux)

```bash
NN=$(printf '%02d' "$EP")
convert "$SRC_HERO" -resize 1024x682! "public/series/ep${NN}-${SLUG}.png"
convert "$SRC_OG" -resize 1200x630! "public/og-series-ep${NN}-${SLUG}.png"
identify "public/series/ep${NN}-${SLUG}.png"
identify "public/og-series-ep${NN}-${SLUG}.png"
```

## Failures that block release

Preflight in `scheduled-release.yml` requires both PNGs on the episode branch at the exact paths above. Missing files = release abort.
