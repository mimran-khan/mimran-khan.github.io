# Beyond Code and non-series pages

## Route

`/beyond-code` -> `src/pages/beyond-code.astro`

Nav label: Beyond Code (also historically Community Care wording in notes).

## Dog rescue facts (do not invent)

- Rocky: German Shepherd, adopted from street 2024
- Sukhi: Labrador, rescued with Goodoo help
- Community dogs: ~20, North Bangalore, night feeding only since 2025
- Anni: in memory, passed at ALAI shelter
- Zoey: hit by vehicle Oct 3 2026, 9 hip fractures, rescued with ALAI help, Rs 11,000 immediate care, month-long recovery, will walk with limp
- Milli, Coco (2026)
- NGOs helped (never "partnered"): ALAI, Goodoo, Akshara Pet Hospital
- Akshara: always offers subsidized treatment for community dogs (not "veterinary partner")
- Total spent: close to Rs 1,50,000 since 2024; ~Rs 4,000/month meals; do not name meal contents
- Money never the point; ask readers to donate via alairescues.in and goodoo.org.in

## Media player rules

- Hand-written `.media-player` / `.media-slide` + one inline script per story
- Autplay timer fixed ~4.5s; videos cut short
- Sensitive media in same slider behind eye-icon reveal + may be disturbing notice
- Slider must NOT skip hidden items
- No duplicate photos; blur very sensitive stills; compress
- Never commit `.mov` - only compressed `.mp4`
- Hero: non-sensitive dogs, one photo each
- In memory tags + pigeon motif for those lost

## Other milestone cards (Sep 2026+)

- IIT Kanpur graduation Jul 15 2026
- BITS Pilani convocation (fix cropping)
- Red Hat Reward Zone recognitions (10 total, deduplicated); Red Hat tile order = tile 2; IBM logo must be real image
- Dataverse Impact Award (Loop Engineering, Q3 2026) as own story
- Speaking tab from LinkedIn posts (drafted copy, not verbatim paste)

## Research pages

Under `src/pages/research/`. Example from prior work: well-typed-agents / DAI 2026 SessionStack. Treat like normal Astro pages with BaseLayout + ShareButtons where applicable.

## Blog posts

Under `src/pages/blog/`:

- loop-engineering
- agents-all-the-way-down
- deltaforge
- claude-code-source
- `[slug].astro` dynamic route may exist

Sitemap hard-codes three blog URLs in `generate-sitemap.mjs` - update that script when adding important blogs.
