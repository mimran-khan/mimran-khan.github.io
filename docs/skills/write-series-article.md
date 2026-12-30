---
name: write-series-article
description: Complete guidelines for writing and publishing a Demystifying AI in 5 Minutes series article. Follow this whenever creating a new episode - covers research, image generation, article writing, site-wide updates, and LinkedIn post drafting.
---

# Write Series Article

Follow this skill end-to-end every time you create a new episode. Do NOT skip steps.

---

## 1. Pre-Production

### Research the Topic

- Search the web for the latest information on the topic
- For research papers: read the abstract, key findings, and methodology
- For new releases: find release date, key specs, benchmarks, and what makes it significant
- For hot topics: identify the controversy, the shift, or the "nobody noticed" angle
- Collect 2-3 reference URLs for the tracker

### Verify Topic Freshness

- New Release topics MUST be from THIS WEEK (not months-old announcements)
- Research Papers should be from the last 1-2 months
- Hot Topics should be currently trending in the AI engineering community
- If a topic is stale, search for a fresh replacement immediately

### Determine Episode Metadata

- **Slug**: short, kebab-case, descriptive (e.g., `agent-harness-grep`, `longcat-2`)
- **Category**: `hot-topic` | `research-paper` | `new-release`
- **Date**: Must match the actual schedule (Mon = hot-topic, Wed = research-paper, Sat = new-release)
- **Episode number**: Sequential from previous
- **Timezone**: All dates are IST (UTC+5:30). Verify day-of-week matches the date.

---

## 2. Image Generation

### File Locations

- Hero image: `public/series/ep{NN}-{slug}.png`
- OG image: `public/og-series-ep{NN}-{slug}.png`

### Hero Image Specifications

- **Final dimensions**: 1024x682 (3:2 aspect ratio, matching Episode 01)
- **DO NOT** force-resize to weird dimensions (no 836x228 or 1536x512 stretching)
- Generate at native resolution, then resize to exactly 1024x682 using `sips -z 682 1024`
- This ensures sharp display in both the article page and series landing page card previews

### OG Image Specifications

- **Final dimensions**: 1200x630 (standard OG ratio)
- Generate at native resolution, then resize to exactly 1200x630 using `sips -z 630 1200`

### Image Design Pattern (MANDATORY)

All episode images MUST follow this exact layout. Use Episode 01 as the reference image.

**Layout:**
- Dark background (#0d1117)
- LEFT SIDE (~40% width): Large bold white title text, vertically centered, clean sans-serif
- RIGHT SIDE (~60% width): 3D isometric technical visualization relevant to the topic, with green (#3fb950) glowing connections and circular icon badges around it (hub-and-spoke style)
- BOTTOM LEFT: "Demystifying AI in 5 Minutes | Episode {NN}" in green (#3fb950) monospace font
- BOTTOM LEFT CORNER: Globe icon + "mimran-khan.github.io" in light gray monospace text

**Style:** Professional, minimal, dark developer aesthetic, green glow effects, 3D isometric diagrams, SaaS landing page quality.

**ALWAYS pass the Episode 01 image as `reference_image_paths`:**
```
reference_image_paths: ["/path/to/public/series/ep01-deep-agents.png"]
```

**OG image** follows the same layout but may include a subtitle below the title (e.g., paper subtitle or tagline).

### Image Generation Commands

```bash
# After generating, resize to exact dimensions:
sips -z 682 1024 /path/to/generated-hero.png --out public/series/ep{NN}-{slug}.png
sips -z 630 1200 /path/to/generated-og.png --out public/og-series-ep{NN}-{slug}.png

# Verify dimensions:
sips -g pixelWidth -g pixelHeight public/series/ep{NN}-{slug}.png
# Should output: pixelWidth: 1024, pixelHeight: 682
```

---

## 3. Article Structure

### File Location

`src/pages/series/demystifying-ai/{slug}.astro`

### Frontmatter

```astro
---
import BaseLayout from '../../../layouts/BaseLayout.astro';
import ShareButtons from '../../../components/ShareButtons.astro';

// Optional: code examples as template literals with span-based syntax highlighting
const codeExample = `...`;
---
```

### BaseLayout Props

```astro
<BaseLayout
  title="{Article Title} | Demystifying AI in 5 Minutes"
  description="{1-2 sentence hook for SEO and social previews}"
  image="/og-series-ep{NN}-{slug}.png"
  keywords="{comma-separated relevant keywords for SEO}"
  publishedDate="{YYYY-MM-DD matching actual publish date}"
>
```

### Custom Styles Block

Add scoped `<style>` inside BaseLayout for card hover effects and custom transitions. Keep consistent with site theme (green accent, border-border, bg-elevated).

### Hero Section

- `pt-20` padding (prevents fixed header overlap)
- Back link: `cd ~/series/demystifying-ai` (links to `/series/demystifying-ai`)
- Hero image in rounded border container: `<img class="w-full h-auto" />`
- Meta badges row:
  - Episode number badge with green pulse dot
  - Category badge (see colors below)
  - **If Research Paper**: Category badge is a hyperlink to the paper URL with arXiv logo + external link icon
  - Date in mono
  - Read time in mono
- Title: `text-2xl md:text-3xl font-bold`
- Subtitle: `text-base text-secondary max-w-2xl`
- ShareButtons component

**Category badge colors:**
- Hot Topic: green (`bg-green/10 border-green/20 text-green`)
- Research Paper: violet (`bg-violet-500/10 border-violet-500/20 text-violet-400`) - hyperlinked to paper
- New Release: cyan (`bg-cyan-500/10 border-cyan-500/20 text-cyan-400`)

**Research Paper badge (hyperlinked):**
```html
<a href="{paper_url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-full hover:bg-violet-500/20 hover:border-violet-500/40 transition-colors">
  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 7l3 5-3 5M15 7l-3 5 3 5" stroke-linecap="round" stroke-linejoin="round"/></svg>
  arXiv: {paper_id}
  <svg class="w-2.5 h-2.5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
</a>
```

### Article Body

Wrap in `<article class="container-main max-w-4xl py-10">`.

#### TL;DR Box (always first)

```html
<div class="rounded-xl border border-green/20 bg-green/[0.03] p-6 mb-10 max-w-3xl">
  <span class="text-xs font-mono text-green font-bold">// TL;DR</span>
  <p class="text-sm text-foreground/90 leading-relaxed mt-3 mb-0">
    {1-2 sentences. Bold the key insight.}
  </p>
</div>
```

#### Visual Sections (2-4 sections)

Every section MUST have a visual element. Options:
- Comparison cards (side-by-side grid with colored borders)
- Stat/metric cards with large numbers
- Layered/stacked architecture diagrams using divs
- Icon grids (2x2 or 1x4 cards with emoji/svg icons)
- Code blocks with styled `<pre>` tags
- Tables with alternating rows
- Progress/bar charts using colored divs

Section heading pattern:
```html
<h2 class="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
  <span class="text-{category_color} font-mono text-sm">#</span> Section Title
</h2>
```

Use category color for section headings: green for hot-topic, violet for research-paper, cyan for new-release.

#### Decision Table (when applicable)

```html
<div class="overflow-hidden rounded-xl border border-border">
  <table class="w-full text-sm">
    <thead><tr class="bg-elevated">...</tr></thead>
    <tbody class="divide-y divide-border">...</tbody>
  </table>
</div>
```

#### Bottom Line Box (always near end)

```html
<div class="rounded-xl border border-green/20 bg-green/[0.03] p-6 max-w-3xl mb-10">
  <span class="text-xs font-mono text-green font-bold">// Bottom Line</span>
  <p class="text-sm text-foreground/90 leading-relaxed mt-3 mb-0">
    {2-3 sentences. Bold the key takeaway.}
  </p>
</div>
```

### Next Episode Teaser

**Tag rules for the teaser:**
- If the next episode is PUBLISHED: show its category badge (Hot Topic / Research Paper / New Release)
- If the next episode is UNPUBLISHED: show only "Upcoming" badge (yellow: `bg-yellow-500/10 border-yellow-500/20 text-yellow-400`). NEVER show the category for unreleased episodes.

Use the color matching the NEXT episode's category for the border/accents (not the current one).

```html
<div class="max-w-3xl border-t border-border pt-8 mt-8">
  <div class="flex items-center gap-2 mb-4">
    <span class="text-[10px] font-mono text-secondary">NEXT EPISODE</span>
    <div class="flex-1 h-px bg-border"></div>
    <span class="text-[10px] font-mono text-secondary">{Day of week}</span>
  </div>
  <div class="rounded-xl border border-dashed border-{color}/30 bg-{color}/[0.02] p-5">
    <div class="flex items-center gap-2 mb-2">
      <span class="text-xs font-mono text-{color} font-bold">#{NN}</span>
      <!-- If published: category badge. If unpublished: Upcoming badge only -->
      <span class="px-2 py-0.5 text-[9px] font-mono bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded">Upcoming</span>
    </div>
    <h3 class="text-base font-semibold text-foreground/70 mb-1">{Title}</h3>
    <p class="text-xs text-secondary/70">{1 sentence teaser}</p>
  </div>
</div>
```

### CTA Footer

All Episodes link + LinkedIn Follow button:
```html
<div class="max-w-3xl mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-xl border border-border bg-elevated">
  <div>
    <p class="text-sm font-semibold text-foreground mb-0.5">Enjoyed this?</p>
    <p class="text-xs text-secondary">New episodes Mon, Wed, Sat.</p>
  </div>
  <div class="flex items-center gap-3">
    <a href="/series/demystifying-ai" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border text-xs text-secondary hover:text-green hover:border-green/30 transition-colors">All Episodes</a>
    <a href="https://www.linkedin.com/in/mohdimran-khan/" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green/10 border border-green/20 text-xs text-green hover:bg-green/20 transition-colors">
      <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
      Follow
    </a>
  </div>
</div>
```

---

## 4. Writing Rules

1. **No em-dashes or en-dashes** - use hyphens (-) or rewrite the sentence
2. **Max 2-3 sentences per paragraph** - prefer bullet points
3. **Every section needs a visual** - no walls of text
4. **Bold key phrases** - make it scannable
5. **5-minute read target** - be concise, not comprehensive
6. **Strong opinionated voice** - "X is dead", "Nobody noticed", "This changes everything"
7. **Code examples must use span-based highlighting** - no external syntax highlighter
8. **LinkedIn URL**: always `https://www.linkedin.com/in/mohdimran-khan/` (with trailing slash)
9. **No "we" or "I"** in article body - use "you" addressing the reader directly
10. **Numbers over words** - "93.1%" not "over ninety percent"

---

## 5. Post-Writing: Site Updates (CURRENT - DATA DRIVEN)

> **AUTHORITY:** If this section ever disagrees with `docs/ops/16-authority-and-conflicts.md`, ops wins.
> Do NOT hand-edit homepage slider markup, series index arrays, previous-episode teaser HTML, or sitemap by hand as the primary path.

After the article is written, update ALL of the following.

### 5.1 `src/data/episodes.json` (REQUIRED)

Add/update the episode object:

- `number`, `slug`, `title`, `hook`, `category`, `day`, `date` (`"Dec 21"` style - NOT ISO), `readTime`, `image`
- On the unreleased branch: `published: false` (release reconcile sets `true`)
- Homepage slider + Up Next + series listing read this file

### 5.2 Episode page wiring (REQUIRED)

- File at `src/pages/series/demystifying-ai/{slug}.astro`
- Prefer starting from `docs/examples/episode-template.astro`
- Include:
```astro
import NextEpisodeTeaser from '../../../components/NextEpisodeTeaser.astro';
...
<NextEpisodeTeaser current={N} />
```
- Do NOT hand-write Upcoming teaser blocks

### 5.3 Hero + OG images (REQUIRED)

See `docs/ops/18-image-generation.md`. Exact paths + pixels required for release preflight.

### 5.4 Staging manifest (REQUIRED for release)

On staging `main`, add/update `manifest.json` entry (`branch: release/epNN`, status `pending`/`queued`, `linkedin_post`, `release_date`). See `docs/ops/07-manifest-schema.md`.

### 5.5 Sitemap (staging)

```bash
node scripts/generate-sitemap.mjs
```

Needs `manifest.json` (staging only). Release workflow also regenerates this. Do not treat hand-editing `public/sitemap.xml` on public as the source of truth.

### 5.6 Optional local planner

`.series-tracker.json` is gitignored. Optional personal notes only - never required for CI/release.

### 5.7 Build Verification

```bash
npm run build
```

Must pass with zero errors.

### 5.8 Validation Sweep

```bash
rg -n '—|–' src/pages/series/demystifying-ai/{slug}.astro
# no category badges labeled Hot Topic/Research/New Release on unpublished teasers
# publishedDate matches display date and release_date
```

### 5.9 Hard-coded series length

If episode number > 72, update homepage hard-coded `72` denominators in `src/pages/index.astro` (progress / "N of 72").

---

## 6. Publishing Checklist

Run through this before marking the task complete:

- [ ] Topic researched with current/fresh sources
- [ ] Hero image generated at 1024x682, follows Episode 01 pattern
- [ ] OG image generated at 1200x630, follows Episode 01 pattern
- [ ] Article `.astro` file created with all sections (TL;DR, visuals, bottom line, next teaser, CTA)
- [ ] Article is mobile-responsive (tables replaced with cards on mobile, proper padding)
- [ ] Research Paper badge hyperlinked to source paper (if applicable)
- [ ] No em-dashes or en-dashes anywhere in the article
- [ ] LinkedIn URL uses trailing slash
- [ ] `episodes.json` entry correct (`date` not ISO; image path; published false until release)
- [ ] Episode uses `<NextEpisodeTeaser current={N} />` (no hand-written Upcoming card)
- [ ] Hero 1024x682 + OG 1200x630 at correct public paths
- [ ] Staging `manifest.json` entry with `branch: release/epNN` + `linkedin_post`
- [ ] Sitemap regenerated on staging OR left to release workflow
- [ ] If ep > 72: homepage `72` hardcodes updated
- [ ] `npm run build` passes cleanly
- [ ] Grep sweep: no em/en dashes; no category badges on unpublished teasers
- [ ] LinkedIn post drafted into manifest
- [ ] User reviewed on localhost

---

## 7. LinkedIn Post Template

Draft a LinkedIn post for every published episode following this structure:

```
Episode {NN}: 5-minute read. Zero fluff : {Title}

{2-3 sentences of punchy hook - the key insight that makes people stop scrolling}

Key findings/points:
- {Bullet 1 with specific numbers or bold claim}
- {Bullet 2}
- {Bullet 3}

The takeaway? {1 sentence actionable conclusion}

{Article URL}

<< Demystifying AI in 5 Minutes
Research papers, hot topics, new releases. Three times a week (Mon/Wed/Sat). Built for engineers who ship. >>

#{hashtags}
```

**Post rules:**
- The series description block (`<< ... >>`) goes ONLY at the bottom, never repeated
- No "Episode XX/150+" counting - just "Episode {NN}"
- Keep hashtags to 8-10 max, relevant to the specific topic
- Include #AgenticAI #AI #MachineLearning #LLMs #SoftwareEngineering as base, add 3-5 topic-specific ones
- Use concrete numbers from the article in bullet points
- Strong opinionated voice matching the article tone

---

## 8. Responsive Design Rules

All articles must be mobile-first responsive:

- Use `md:` breakpoints for desktop enhancements
- Tables: hide on mobile (`hidden md:block`), replace with stacked cards (`md:hidden`)
- Padding: smaller on mobile (e.g., `p-4 md:p-6`)
- Grid layouts: `grid-cols-1 md:grid-cols-2`
- Card widths in sliders: `w-[85vw] md:w-[calc(50%-0.5rem)]`
- Schedule grids: compact pills on mobile, full 7-col on desktop
- No horizontal overflow on mobile - add `overflow-x: hidden` to body

---

## 9. Tag Display Rules (Critical)

| Episode State | What to Show | Badge Style |
|--------------|-------------|-------------|
| Published (latest) | Category badge + "Latest" badge | Category color + green pulse |
| Published (older) | Category badge only | Category color |
| Upcoming/Unreleased | "Upcoming" badge ONLY | Yellow (`bg-yellow-500/10 border-yellow-500/20 text-yellow-400`) |

**NEVER** show category names (Hot Topic / Research Paper / New Release) for unreleased episodes.
**ALWAYS** show "Latest" tag on the most recently published episode on homepage.

---

## Quick Reference: Category Colors

| Category | Primary Color | Badge Classes |
|----------|--------------|---------------|
| hot-topic | green | `bg-green/10 border-green/20 text-green` |
| research-paper | violet | `bg-violet-500/10 border-violet-500/20 text-violet-400` |
| new-release | cyan | `bg-cyan/10 border-cyan/20 text-cyan` |

## Quick Reference: Schedule

| Day | Category | Color |
|-----|----------|-------|
| Monday | Hot Topic | Green |
| Wednesday | Research Paper | Violet |
| Saturday | New Release | Cyan |
