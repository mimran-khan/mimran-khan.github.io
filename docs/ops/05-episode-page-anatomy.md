# Episode page anatomy (bone level)

File path MUST be:
`src/pages/series/demystifying-ai/{slug}.astro`
where `{slug}` matches `episodes.json[].slug` and `manifest.json[].slug` exactly.

## Skeleton (order of sections)

1. Frontmatter imports: `BaseLayout`, `ShareButtons`, optionally `NextEpisodeTeaser`
2. `<BaseLayout ...props>`
3. Optional scoped `<style>` for hover cards (tint matches category: green/violet/cyan)
4. **Hero `<section>`**
   - gradient wash using category color at low alpha
   - `pt-20` to clear fixed header
   - back link monospace: `cd ~/series/demystifying-ai` -> `/series/demystifying-ai`
   - hero `<img src="/series/ep{NN}-{slug}.png">` in `rounded-xl border border-border`
   - badge row: EP number (pulse), category, optional arXiv link, optional project link, full date, read time
   - `<h1>` title
   - subtitle paragraph (opinionated hook; can use `<strong>`)
   - `<ShareButtons ... />`
5. **`<article class="container-main max-w-4xl py-8 md:py-10 overflow-hidden">`**
6. TL;DR box (category-colored border)
7. Visual sections (2-4): each needs a visual (stat cards, grids, tables, code)
8. Optional decision table
9. Bottom Line box
10. Optional external CTA buttons (arXiv / project)
11. `<NextEpisodeTeaser current={N} />`  (import if not already)
12. Enjoyed-this CTA footer (All Episodes + LinkedIn Follow with trailing slash)
13. Close `</article></BaseLayout>`

## TL;DR box pattern (category-colored)

Research example (violet):
```html
<div class="rounded-xl border border-violet-500/20 bg-violet-500/[0.03] p-4 md:p-6 mb-8 md:mb-10 max-w-3xl">
  <span class="text-xs font-mono text-violet-400 font-bold">// TL;DR</span>
  <p class="text-sm text-foreground/90 leading-relaxed mt-3 mb-0">...</p>
</div>
```

Hot topic: swap violet -> green (`border-green/20`, `bg-green/[0.03]`, `text-green`).
New release: cyan equivalents.

TL;DR for papers MUST credit authors + arXiv (+ venue if oral/spotlight). Include full calendar date.

## Section heading pattern

```html
<h2 class="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
  <span class="text-violet-400 font-mono text-sm">#</span> Section Title
</h2>
```

## Writing rules (enforced)

1. No em/en dashes
2. Max 2-3 sentences per paragraph
3. Visual every section
4. Bold key phrases
5. ~5 minute read
6. Opinionated; address **you**; never "I"/"we" in body
7. Numbers over words (`93.1%` not "over ninety percent")
8. Span-based code highlighting only
9. Escape `{` `}` in Astro code samples
10. Fact-check; no hero overclaim
11. Check overlap with published episode topics

## Tag display rules

| State | Show |
|-------|------|
| Published latest (homepage) | Category + Latest (green pulse) |
| Published older | Category only |
| Unpublished | Upcoming only (yellow) - NEVER category name |

## Reference implementation

1. **Start from** `docs/examples/episode-template.astro` (copy into `src/pages/series/demystifying-ai/{slug}.astro`).
2. **Then mirror styling** from a recent same-category published episode (e.g. research: `agentabstain.astro` / `evolver-agent-experience.astro`).
3. Required import:

```astro
import NextEpisodeTeaser from '../../../components/NextEpisodeTeaser.astro';
```

4. Astro brace trap example - literal braces in code samples:

```astro
{`const x = 1;`}
// or {'{'} and {'}'} when interpolating inside text
```
