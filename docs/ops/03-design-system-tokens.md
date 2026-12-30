# Design system - tokens, classes, image spec (bone level)

## CSS variables (`src/styles/global.css` `:root`)

RGB triplets (used via Tailwind `rgb(var(--token) / <alpha-value>)`):

| Token | RGB | Approx hex |
|-------|-----|------------|
| `--color-bg` | 13 17 23 | `#0d1117` |
| `--color-bg-elevated` | 22 27 34 | `#161b22` |
| `--color-bg-subtle` | 33 38 45 | `#21262d` |
| `--color-bg-muted` | 48 54 61 | `#30363d` |
| `--color-text` | 240 246 252 | `#f0f6fc` |
| `--color-text-secondary` | 139 148 158 | `#8b949e` |
| `--color-text-muted` | 110 118 129 | `#6e7681` |
| `--color-green` | 63 185 80 | `#3fb950` |
| `--color-green-dim` | 46 160 67 | `#2ea043` |
| `--color-cyan` | 57 211 213 | `#39d3d5` |
| `--color-border` | 48 54 61 | `#30363d` |
| `--color-border-hover` | 139 148 158 | `#8b949e` |

Tailwind color names mapped in `tailwind.config.mjs`:
`background`, `elevated`, `subtle`, `muted`, `foreground`, `secondary`, `text-muted`, `green`, `green-dim`, `cyan`, `border`, `border-hover`.

Violet for research papers is Tailwind stock `violet-400` / `violet-500` (not a CSS variable).

## Typography

- Sans: `Geist`, fallback Inter/system
- Mono: `Geist Mono`, fallback JetBrains Mono
- Loaded in BaseHead from Google Fonts: weights 400/500/600/700 (Geist) and 400/500 (Geist Mono)
- Utility sizes: `display`, `h1`, `h2`, `h3`, `body`, `small`, `mono` in tailwind config

## Layout / component classes (must reuse)

| Class | Definition intent |
|-------|-------------------|
| `.container-main` | `mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8` |
| `.section` | `py-6 md:py-10` |
| `.section-heading` | uppercase tracking green label |
| `.card` | elevated + border + hover border |
| `.btn` / `.btn-primary` / `.btn-secondary` / `.btn-ghost` | magnetic JS binds to `.btn` |
| `.pill` | mono small badge |
| `.link` | green underline offset |
| `.scrollbar-hide` | hide scrollbar on horizontal sliders |
| `.terminal*` | terminal aesthetic helpers |

Body: `min-width: 320px`, `overflow-x: hidden`, smooth scroll (disabled under prefers-reduced-motion).

Selection color: `rgba(63, 185, 80, 0.3)`.

## Category accent mapping (episodes)

| category value | Day | Accent | Badge classes |
|----------------|-----|--------|---------------|
| `hot-topic` | Monday | green | `bg-green/10 border-green/20 text-green` |
| `research-paper` | Wednesday | violet | `bg-violet-500/10 border-violet-500/20 text-violet-400` |
| `new-release` | Saturday | cyan | `bg-cyan/10 border-cyan/20 text-cyan` (skill sometimes writes `bg-cyan-500/...` - match existing episode of same category) |

Upcoming (unpublished) badge ONLY:
`bg-yellow-500/10 border-yellow-500/20 text-yellow-400` text `Upcoming`

Latest (homepage) uses green pulse dot on the newest published ep.

## Episode hero image - pixel rules

Reference file: `public/series/ep01-deep-agents.png`

| Asset | Path template | Exact pixels | macOS resize |
|-------|---------------|--------------|--------------|
| Hero | `public/series/ep{NN}-{slug}.png` | **1024 x 682** | `sips -z 682 1024 in.png --out out.png` |
| OG | `public/og-series-ep{NN}-{slug}.png` | **1200 x 630** | `sips -z 630 1200 in.png --out out.png` |

`{NN}` = episode number zero-padded to 2 digits (`01`..`72`...).

Composition mandatory:
1. Background fill `#0d1117`
2. LEFT ~40%: large bold white title, vertically centered, clean sans
3. RIGHT ~60%: 3D isometric topic visual, green `#3fb950` glow, hub-and-spoke circular badges
4. BOTTOM LEFT monospace green: `Demystifying AI in 5 Minutes | Episode {NN}`
5. BOTTOM LEFT corner light gray mono: globe icon + `mimran-khan.github.io`

When calling image generation tools, pass:
`reference_image_paths: [".../public/series/ep01-deep-agents.png"]`

Verify:
```bash
sips -g pixelWidth -g pixelHeight public/series/epNN-slug.png
# pixelWidth: 1024, pixelHeight: 682
```

Do NOT ship stretched weird sizes (836x228, 1536x512, etc.).

## Typography / punctuation site-wide

- **Forbidden characters:** em-dash `—` (U+2014), en-dash `–` (U+2013)
- Replacement: ASCII hyphen `-` or rewrite as ` - `
- Grep gate before commit: `rg -n '—|–' src public -g '!*.png'`

## Responsive rules (episodes)

- Prefer `md:` breakpoints
- Tables: `hidden md:block` + stacked cards `md:hidden`
- Padding: `p-4 md:p-6`
- Grids: `grid-cols-1 md:grid-cols-2` or review preference `grid-cols-2 md:grid-cols-4`
- Slider cards: `w-[85vw] md:w-[calc(50%-0.5rem)]`
- No horizontal overflow

## Astro curly-brace trap

Inside `.astro` files, literal `{` `}` in code samples must be escaped (e.g. `{'{'}`) or Astro treats them as expressions. This broke OX Alpha once. Always build after adding code blocks.
