# Identity, repos, remotes, paths

## People / brand

| Field | Exact value |
|-------|-------------|
| Legal / byline name | Mohammed Imran Khan |
| Site brand / logo text | `~/imran-khan` |
| Live origin | `https://mimran-khan.github.io` |
| LinkedIn (always trailing slash) | `https://www.linkedin.com/in/mohdimran-khan/` |
| GitHub user | `mimran-khan` |
| Topmate booking | `https://topmate.io/mohdimran_khan` |
| GA4 measurement ID | `G-SW4GRWXV31` |
| Google site verification meta | `9YAPhMGIK7OYp3JqaWvd5RV768Qe6oQESDiy5Xpzew0` |
| Twitter creator (BaseHead) | `@mimran_khan` |
| Series name | Demystifying AI in 5 Minutes |
| Timezone for ALL release/LinkedIn date logic | `Asia/Kolkata` (IST, UTC+5:30) |

## Two-repo architecture (non-negotiable)

| Role | GitHub slug | Local path (canonical on this Mac) | Purpose |
|------|-------------|--------------------------------------|---------|
| Staging (ops source of truth) | `mimran-khan/site-staging` | `$SITE_STAGING` (wherever you cloned it) | `manifest.json`, release + LinkedIn workflows, episode branches `release/epNN`, full history |
| Public (GitHub Pages) | `mimran-khan/mimran-khan.github.io` | `$SITE_PUBLIC` (wherever you cloned it) | Live site only; `deploy.yml`; force-updated by staging release |

Example on one historical Mac (NOT required): `~/Documents/site-staging` and `~/Documents/mimran-khan.github.io`.

### Remotes on staging clone

```
origin  https://github.com/mimran-khan/site-staging.git
public  https://github.com/mimran-khan/mimran-khan.github.io.git
```

### Remotes on public clone

```
origin  https://github.com/mimran-khan/mimran-khan.github.io.git
```

## Exact filesystem map (application)

```
astro.config.mjs
  site: 'https://mimran-khan.github.io'
  output: 'static'
  build.format: 'file'
  integrations: [@astrojs/tailwind]
  devToolbar.enabled: false

package.json scripts:
  npm run dev     -> astro dev
  npm run build   -> astro check && astro build
  npm run preview -> astro preview

src/layouts/BaseLayout.astro
  wraps BaseHead + Header + <slot/> + Footer
  props: title, description, image?, keywords?, publishedDate?, modifiedDate?, articleSection?, articleTags?

src/components/
  BaseHead.astro          # SEO, OG, Twitter, JSON-LD, GA4, fonts
  Header.astro            # fixed nav h-14, logo ~/imran-khan -> /
  Footer.astro
  ShareButtons.astro      # props: title, url (site-relative path)
  NextEpisodeTeaser.astro # props: current: number (episode number)
  ...cards, Beyond Code media, etc.

src/pages/
  index.astro
  beyond-code.astro
  404.astro
  blog/
    loop-engineering.astro
    agents-all-the-way-down.astro
    deltaforge.astro
    claude-code-source.astro
    [slug].astro
  series/demystifying-ai/
    index.astro
    {slug}.astro            # ONE file per episode; filename MUST == episodes.json.slug
  research/
    *.astro

src/data/episodes.json      # array of episode objects (see 06)
src/content/
  config.ts                 # zod schemas for experience, projects, achievements
  experience/*.md
  projects/*.md
  achievements/*.md
src/styles/global.css       # CSS variables + component classes
src/assets/images/...       # logos, speaking, community media sources

public/
  series/ep{NN}-{slug}.png           # hero 1024x682; NN zero-padded 2 digits
  og-series-ep{NN}-{slug}.png        # OG 1200x630
  og-default.png / og-image.svg      # fallbacks - keep present
  sitemap.xml
  favicon.svg
  videos/ ...                        # mp4 only in git; never .mov

scripts/
  generate-sitemap.mjs   # REQUIRES manifest.json (staging only)
  generate-og.mjs
  package-ep58-72.mjs    # historical packaging helper

.github/workflows/ (staging)
  scheduled-release.yml
  linkedin-post.yml
  emergency-release.yml
  keepalive.yml
  deploy.yml             # also present; public has deploy only after clean

manifest.json            # staging only; stripped on public push
AGENTS.md
docs/
```

## Live URL construction rules

| Kind | Pattern |
|------|---------|
| Episode HTML | `https://mimran-khan.github.io/series/demystifying-ai/{slug}` |
| Episode hero | `https://mimran-khan.github.io/series/ep{NN}-{slug}.png` |
| Episode OG | `https://mimran-khan.github.io/og-series-ep{NN}-{slug}.png` |
| Series index | `https://mimran-khan.github.io/series/demystifying-ai` |
| Beyond Code | `https://mimran-khan.github.io/beyond-code` |
| Blog | `https://mimran-khan.github.io/blog/{slug}` |

`ShareButtons` builds absolute URL as `` `https://mimran-khan.github.io${url}` `` where `url` is a path starting with `/`.

LinkedIn API article URL must use **no `www.`**.

## Header nav (exact)

From `Header.astro`:

```
/#research          Publications
/#experience        Experience
/series/demystifying-ai   Series
/#blog              Blog
/#projects          Projects
/#contact           Contact
/beyond-code        Beyond Code
```

Logo click: if already on `/` or `/index.html`, smooth-scroll top; else navigate `/`.

`scroll-margin-top: 4.5rem` on `[id]` in `global.css` so hash links clear the fixed header.

## Gitignore (exact categories)

Ignored: `dist/`, `node_modules/`, `.env*`, `.DS_Store`, `.vscode/`, `.idea/`, `.cursor/skills/`, `*.swp`, `.series-tracker.json`, `.astro/`

Implication: the writing skill under `.cursor/skills/` is NOT in git. Canonical committed copy is `docs/skills/write-series-article.md`.
