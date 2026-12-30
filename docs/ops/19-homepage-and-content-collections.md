# Homepage + content collections (IRONCLAD)

## Homepage (`src/pages/index.astro`)

### Series block (data-driven)

```js
import episodes from '../data/episodes.json';
const publishedEpisodes = episodes.filter(ep => ep.published).reverse();
const nextEpisode = episodes.find(ep => !ep.published);
```

- Published slider iterates `publishedEpisodes`
- Up Next uses `nextEpisode` (unpublished entry in `episodes.json`)
- **Do not** hand-append cards for a new episode; update `episodes.json`

### Hard-coded series length

Search for `72` in `index.astro` (progress bar / "N of 72"). If publishing beyond EP72, update those denominators in the same change set.

### Other homepage sections

Experience, projects, achievements, blog cards, contact, research anchors are separate from the series pipeline. Edit the corresponding content collections or page sections; do not touch release workflows.

## Content collections

Schemas: `src/content/config.ts`

| Collection | Dir | Key fields |
|------------|-----|------------|
| experience | `src/content/experience/*.md` | company, role, startDate, endDate?, location, order, highlights[] |
| projects | `src/content/projects/*.md` | title, description, techStack[], link?, github?, featured, order |
| achievements | `src/content/achievements/*.md` | title, description, year, order |

Add/edit markdown files with frontmatter matching the zod schema. `order` controls sort.

Images for cards usually live under `src/assets/images/...` and are imported in components/pages.

## Research pages

`src/pages/research/{slug}.astro` - normal Astro pages with `BaseLayout`. Not part of episode release cron. Ship via staging main + mirror to public (see ops/09).

## Blog posts

`src/pages/blog/{slug}.astro`. If the post should appear in sitemap, also update hard-coded `blogUrls` in `scripts/generate-sitemap.mjs` on staging and regenerate.

## Nav / header

`src/components/Header.astro` `navLinks` array. Logo text `~/imran-khan`. Book a Call -> Topmate URL.


## Research data

File: `src/data/publications.json`

- Drives `src/pages/research/[slug].astro`
- Current slugs include: `well-typed-agents`, `pvc-shadow-plant`, `bounded-autonomy`
- Adding a paper: append JSON object with `slug` + page fields, add assets under `public/research/`, regenerate sitemap on staging

## Sitemap coverage (staging)

`scripts/generate-sitemap.mjs` includes:

- `/`, blogs (hard-coded list), `/beyond-code`
- `/research/{slug}` from `publications.json`
- `/series/demystifying-ai` + published episodes

When adding a new top-level page, update `staticUrls` or the relevant data source in that script, then run `node scripts/generate-sitemap.mjs`.
