# Component APIs (exact props and behavior)

## `BaseLayout.astro`

```ts
interface Props {
  title: string;
  description: string;
  image?: string;
  keywords?: string;
  publishedDate?: string;   // YYYY-MM-DD
  modifiedDate?: string;
  articleSection?: string;
  articleTags?: string[];
}
```

Renders: `<BaseHead .../>`, fixed `<Header/>`, `<main><slot/></main>`, `<Footer/>`, magnetic `.btn` script.

## `BaseHead.astro`

Defaults:
- `image` default historically `/og-image.svg` - prefer explicit `/og-series-epNN-slug.png` on episodes; keep `/og-default.png` present for other fallbacks
- `fullTitle`: if title === `'Home'` use long homepage title; else `` `${title} | Imran Khan` ``
- `isBlog` true when path starts with `/blog` or `/series/` -> `og:type=article` + BlogPosting JSON-LD
- Canonical: `new URL(Astro.url.pathname, Astro.site)`
- OG image absolute via `new URL(image, Astro.site)` with width 1200 height 630
- Keywords fallback string includes IBM, Red Hat, Mercedes-Benz, Agentic AI, IIT Kanpur, BITS Pilani, etc.
- Person schema sameAs: GitHub + LinkedIn trailing slash URL
- Fonts preconnect + Geist stylesheet
- Inline `html { background-color: #000000; }`

Episode pages SHOULD pass:
```
title="{Article Title} | Demystifying AI in 5 Minutes"
description="{1-2 sentence hook}"
image="/og-series-ep{NN}-{slug}.png"
keywords="comma,separated"
publishedDate="YYYY-MM-DD"   # MUST match displayed date
articleSection="Demystifying AI"
articleTags={[...]}
```

## `ShareButtons.astro`

```ts
interface Props { title: string; url: string; }
```

- `url` = site-relative path beginning with `/`, e.g. `/series/demystifying-ai/agentabstain`
- Absolute: `https://mimran-khan.github.io${url}`
- LinkedIn share (browser share dialog, NOT the API poster):
  `https://www.linkedin.com/shareArticle?mini=true&url=ENCODED&title=ENCODED`
- WhatsApp: `https://wa.me/?text=ENCODED(title - fullUrl)`
- Copy button: `navigator.clipboard.writeText(fullUrl)` with 2s check icon

Usage in episode hero:
```astro
<ShareButtons title="Exact episode title" url="/series/demystifying-ai/{slug}" />
```

## `NextEpisodeTeaser.astro`

```ts
interface Props { current: number; }
```

Logic:
1. Import `../data/episodes.json`
2. `next = episodes.find(ep => ep.number === current + 1)`
3. If next missing -> "Coming Soon" dashed green card
4. If `next.published === true` -> clickable `<a href=/series/demystifying-ai/${next.slug}>` with **category badge**
5. If `next.published === false` -> non-link dashed card with **Upcoming** yellow badge ONLY (never category label)

Category config keys inside component: `hot-topic`, `research-paper`, `new-release` with label/color/bg/border/text/hoverBorder.

Exact import path from an episode file (`src/pages/series/demystifying-ai/{slug}.astro`):

```astro
import NextEpisodeTeaser from '../../../components/NextEpisodeTeaser.astro';
```

Usage at end of article body (before CTA):

```astro
<NextEpisodeTeaser current={72} />
```

`current` MUST equal this episode's number.

Do NOT hand-write a duplicate Upcoming teaser block. The component is the source of truth.

Golden copy-paste starter: `docs/examples/episode-template.astro`.
Also compare a live same-category episode under `src/pages/series/demystifying-ai/`.

## Content collections (`src/content/config.ts`)

### experience
`company`, `role`, `startDate`, `endDate?`, `location`, `order`, `highlights: string[]`

### projects
`title`, `description`, `techStack: string[]`, `link?`, `github?`, `featured` default false, `order`

### achievements
`title`, `description`, `year`, `order`
