# AGENTS.md - mimran-khan site ops (source of truth)

Machine-readable + human-readable handbook for any agent or machine working on Imran Khan's portfolio and **Demystifying AI in 5 Minutes** series.

**Read this file first on a new machine.** Then read `docs/skills/write-series-article.md` before writing an episode.

| Item | Value |
|------|-------|
| Owner | Mohammed Imran Khan |
| Live site | https://mimran-khan.github.io |
| Public repo | `mimran-khan/mimran-khan.github.io` |
| Staging repo (THIS repo - ops source of truth) | `mimran-khan/site-staging` |
| Stack | Astro 4 + Tailwind, static GitHub Pages |
| LinkedIn profile | `https://www.linkedin.com/in/mohdimran-khan/` (trailing slash required) |
| Timezone for all release dates | Asia/Kolkata (IST, UTC+5:30) |
| Series cadence | Mon = hot-topic (green), Wed = research-paper (violet), Sat = new-release (cyan) |

---

## 0. New machine bootstrap

```bash
# 1) Clone BOTH repos side by side
cd ~/Documents   # or any work root
git clone https://github.com/mimran-khan/site-staging.git
git clone https://github.com/mimran-khan/mimran-khan.github.io.git

# 2) Staging is where you author episodes and run the release pipeline
cd site-staging
npm ci
npm run dev          # local preview
npm run build        # must pass with zero errors before any push

# 3) Auth for GitHub CLI (needed for secrets inspection, dispatches, recovery)
gh auth login
gh repo view mimran-khan/site-staging

# 4) Optional: large pushes
git config http.postBuffer 524288000   # only if you hit HTTP buffer errors; do not change other git config casually
```

**Which repo to edit**

| Change type | Edit in | Push to |
|-------------|---------|---------|
| New / unreleased episode | staging branch `release/epNN` | `origin` on staging |
| Pipeline, `manifest.json`, workflows | staging `main` | `origin` on staging |
| Site-wide non-episode pages (Beyond Code, research, homepage chrome) | Prefer staging `main`, then ensure public has it | See section 6 |
| Never invent paths like `articles/` or `images/` | - | - |

**Do not** commit secrets, PATs, LinkedIn tokens, or cron-job.org API keys into git. Document names and locations only (section 9).

**Do not** add `Co-authored-by: Cursor` trailers to commits.

**Do not** post to LinkedIn unless the user explicitly asks. Re-test releases often say "no linkedin post".

---

## 1. Repo layout and important paths

### 1.1 Application paths (same in staging and public after clean)

```
src/pages/index.astro                          # homepage
src/pages/beyond-code.astro                    # Beyond Code / community
src/pages/series/demystifying-ai/index.astro   # series landing
src/pages/series/demystifying-ai/{slug}.astro  # one file per episode
src/pages/blog/*.astro                         # standalone blogs
src/pages/research/*.astro                     # research pages (e.g. well-typed-agents)
src/data/episodes.json                         # episode metadata (drives teasers / Up Next)
src/content/{experience,projects,achievements} # content collections
src/content/config.ts                          # collection schemas
src/components/NextEpisodeTeaser.astro         # <NextEpisodeTeaser current={N} />
src/components/ShareButtons.astro
src/layouts/BaseLayout.astro
src/styles/global.css                          # scroll-margin-top for /#section nav
public/series/ep{NN}-{slug}.png                # hero 1024x682
public/og-series-ep{NN}-{slug}.png             # OG 1200x630
public/og-default.png                          # BaseHead fallback - must exist
public/sitemap.xml
scripts/generate-og.mjs
scripts/generate-sitemap.mjs                   # needs manifest.json -> staging only
```

### 1.2 Staging-only paths (stripped before public push)

```
manifest.json                                  # episode statuses, LinkedIn text, dates
.github/workflows/scheduled-release.yml
.github/workflows/linkedin-post.yml
.github/workflows/emergency-release.yml
.github/workflows/keepalive.yml
AGENTS.md                                      # this file (kept on staging; may also land on public if not stripped)
docs/skills/write-series-article.md
```

Public repo keeps only `.github/workflows/deploy.yml`.

### 1.3 Local-only / gitignored (never rely on these being on a new machine)

```
.series-tracker.json                           # gitignored planner
.cursor/skills/                                # gitignored; copy lives in docs/skills/
CLAUDE.md                                      # historically local-only notes on public clone
linkedin-posts-*.md                            # draft scratch files, often untracked
```

### 1.4 Live URL routes

| Route | Purpose |
|-------|---------|
| `/` | Homepage |
| `/series/demystifying-ai` | Series index |
| `/series/demystifying-ai/{slug}` | Episode page |
| `/beyond-code` | Community / recognition |
| `/blog/{slug}` | Blog posts |
| `/research/{slug}` | Research pages |
| `/og-series-ep{NN}-{slug}.png` | OG image (absolute URL used by LinkedIn) |

Episode live check used by pipelines:

`https://mimran-khan.github.io/series/demystifying-ai/${SLUG}` must return HTTP 200.

---

## 2. Design system and how pages are designed

### 2.1 Global visual language

- Dark developer aesthetic; primary accent green `#3fb950`
- Background reference for heroes: `#0d1117`
- Site-wide: **no em-dashes or en-dashes** anywhere - use ` - ` or rewrite
- Header logo -> `/`; nav links -> `/#section` with `scroll-margin-top` in `global.css`
- Every `src="/..."` must map to a real file under `public/`
- Prefer existing components (`BaseLayout`, `ShareButtons`, `NextEpisodeTeaser`) over new patterns
- Cards / borders use `border-border`, `bg-elevated`, green/violet/cyan category accents

### 2.2 Episode hero + OG image design (mandatory)

Reference image: `public/series/ep01-deep-agents.png`

| Asset | Path | Size | Resize |
|-------|------|------|--------|
| Hero | `public/series/ep{NN}-{slug}.png` | 1024x682 | `sips -z 682 1024` |
| OG | `public/og-series-ep{NN}-{slug}.png` | 1200x630 | `sips -z 630 1200` |

Layout:

- Dark `#0d1117` background
- Left ~40%: large bold white title
- Right ~60%: green isometric / technical visual with hub-and-spoke badges
- Bottom left byline: `Demystifying AI in 5 Minutes | Episode NN` in green monospace
- Bottom left corner: globe + `mimran-khan.github.io`

When generating images, pass EP01 as `reference_image_paths`.

```bash
sips -z 682 1024 generated-hero.png --out public/series/ep{NN}-{slug}.png
sips -z 630 1200 generated-og.png --out public/og-series-ep{NN}-{slug}.png
sips -g pixelWidth -g pixelHeight public/series/ep{NN}-{slug}.png
```

### 2.3 Episode article page structure

File: `src/pages/series/demystifying-ai/{slug}.astro`

Required sections:

1. `BaseLayout` with title, description, `image` (OG path), keywords, `publishedDate` (YYYY-MM-DD matching real date)
2. Hero (`pt-20`), back link, hero image, meta badges, title, subtitle, `ShareButtons`
3. TL;DR box
4. 2-4 visual sections (every section needs a visual - cards, stats, tables, code)
5. Decision table when relevant
6. Bottom Line box
7. `<NextEpisodeTeaser current={N} />` (data-driven from `episodes.json` - do not hand-write Upcoming teasers)
8. CTA footer (All Episodes + LinkedIn Follow)

Category badge colors:

| Category | Day | Classes |
|----------|-----|---------|
| hot-topic | Mon | `bg-green/10 border-green/20 text-green` |
| research-paper | Wed | `bg-violet-500/10 border-violet-500/20 text-violet-400` (link to paper) |
| new-release | Sat | `bg-cyan-500/10 border-cyan/20 text-cyan` |

Unreleased content: show only **Upcoming** (yellow). Never show category for unreleased.

### 2.4 Writing rules (articles and site copy)

1. No em/en dashes
2. Max 2-3 sentences per paragraph
3. Visual in every section
4. Bold key phrases
5. ~5 minute read
6. Opinionated voice; address reader as **you**; no "I" / "we"
7. Numbers over words
8. Span-based code highlighting only (no highlighter library)
9. In `.astro` files, escape literal `{` `}` in code samples or the build breaks
10. Fact-check; credit paper authors + arXiv; no overclaiming in hero
11. Grid preference from reviews: `grid-cols-2 md:grid-cols-4` where it fits
12. Show the user the article locally before pushing

Full checklist: `docs/skills/write-series-article.md`.

### 2.5 Beyond Code / community design rules

- NGOs (ALAI, Goodoo, Akshara) **helped** - never say "partnered"
- Akshara: subsidized treatment for community dogs, not "veterinary partner"
- Money is never the point; point readers to alairescues.in and goodoo.org.in
- Unified media player (`.media-player` / `.media-slide` + inline script); autoplay ~4.5s
- Sensitive media: same slider, eye-icon reveal, "may be disturbing"; do not skip hidden slides
- No duplicate photos; blur very sensitive stills; compress media; never commit `.mov` (mp4 only)
- Hero: non-sensitive dogs, one photo each; "In memory" tags (pigeon motif for those lost)
- Draft proper copy from facts; do not paste LinkedIn text verbatim

### 2.6 Data-driven UI (do not hard-code stale lists)

- Homepage series slider, series index, and Up Next are driven by `src/data/episodes.json`
- `NextEpisodeTeaser` reads `episodes.json` via `current` prop
- Skill sections that say "hand-edit homepage / sitemap / tracker" are partly stale - prefer updating `episodes.json` + letting release regenerate sitemap on staging
- Episode count strings like "75 episodes" may still be hard-coded in index pages - update if the series length changes

`episodes.json` date style: `"Oct 4"` (not ISO). ISO dates previously crashed sitemap generation (EP38).

---

## 3. Build, test, and local preview

```bash
npm ci
npm run dev      # http://localhost:4321 (Astro default)
npm run build    # runs astro check && astro build - MUST be clean before push
```

Pre-push validation for an episode branch:

```bash
# files exist
test -f "src/pages/series/demystifying-ai/${SLUG}.astro"
test -f "public/series/ep$(printf '%02d' $EP)-${SLUG}.png"
test -f "public/og-series-ep$(printf '%02d' $EP)-${SLUG}.png"
test -f src/data/episodes.json

# no stale dirs
! test -d articles
! test -d images

npm run build

# grep sweep
rg -n '—|–' src/pages/series/demystifying-ai/${SLUG}.astro   # must find nothing
rg -n '\b(I|we)\b' src/pages/series/demystifying-ai/${SLUG}.astro  # avoid first person in body
```

Release pipeline also runs `npm ci && npx astro build` on the `release-clean` tree before force-pushing to public.

Public Pages note: GitHub Pages source may still be "legacy branch", so a Jekyll `pages-build-deployment` can fail after each push. Real deploy is Actions `Deploy to GitHub Pages` (`deploy.yml`). Ignore Jekyll noise if Actions deploy succeeded.

---

## 4. How we commit to staging

### 4.1 Staging remotes

```
origin  -> https://github.com/mimran-khan/site-staging.git
public  -> https://github.com/mimran-khan/mimran-khan.github.io.git   # often configured locally for cherry-picks
```

### 4.2 Authoring a new episode (correct path)

1. Fetch and sync:
   ```bash
   git fetch origin --prune
   git checkout main
   git pull origin main
   ```
2. Create / update branch named **`release/epNN`** (NOT `epNN`). Manifest `branch` field must match exactly.
3. Put files at real Astro paths (`src/pages/...`, `public/...`) - never `articles/` or `images/`.
4. Update `src/data/episodes.json` on the branch (entry for this ep; published false until release).
5. Commit on the episode branch with conventional messages, e.g.:
   ```
   feat: EP72 — AgentAbstain
   ```
6. Push branch:
   ```bash
   git push -u origin release/epNN
   ```
7. On staging `main`, ensure `manifest.json` has an entry:
   ```json
   {
     "ep": 72,
     "branch": "release/ep72",
     "slug": "agentabstain",
     "title": "...",
     "status": "pending",
     "release_date": "2026-12-19",
     "hook": "...",
     "category": "hot-topic",
     "day": "Sat",
     "date": "Dec 19",
     "readTime": "5 min",
     "image": "/series/ep72-agentabstain.png",
     "linkedin_post": "full post text here..."
   }
   ```
8. Status machine: `queued` -> `pending` -> `published`. Only **`pending`** with `release_date <= today IST` fires. A `queued` entry never releases.

Commit message style observed on staging: `feat:`, `fix:`, `chore:`, `release: Episode N - Title`.

### 4.3 Editing staging main (pipeline / site-wide)

```bash
git checkout main && git pull origin main
# edit manifest / workflows / shared pages
git add -A
git commit -m "$(cat <<'EOF'
chore: describe why

EOF
)"
git push origin main
```

If pending episode branches need the same site-wide fix, rebase or cherry-pick onto each `release/epNN` that still exists (do not continuously rebase the whole chain unless releasing).

### 4.4 Delete a release branch safely

Tags and branches share names like `release/epNN`. Prefer:

```bash
git push origin --delete refs/heads/release/epNN
```

not ambiguous `git push --delete release/epNN`.

---

## 5. How we commit to public `main`

### 5.1 Automated path (normal)

Staging `scheduled-release.yml` builds a temporary `release-clean` branch that:

1. Removes staging-only workflows + `manifest.json`
2. Removes stale `articles/` / `images/` if present
3. Trims `episodes.json` to published + next unpublished
4. Runs Astro build
5. **Force-pushes** `release-clean:main` to public using `PUBLIC_REPO_PAT`

Public `main` is therefore often rewritten by releases. Treat `origin/main` on public as source of truth after fetch.

### 5.2 Manual path (site-wide changes outside an episode)

Because releases force-push from staging, **public-only commits can be wiped**. Pattern that works:

1. Land the change on **staging `main`** first
2. Also push / cherry-pick to public `main` if it must go live immediately
3. Rebase or update outstanding `release/epNN` branches so the next release does not regress the change

Before any manual public work:

```bash
cd mimran-khan.github.io
git fetch origin
git status -sb
# if diverged from a release: save work on a side branch, then reset/rebase to origin/main
```

Avoid pushing to public `main` near release windows: **Mon/Wed/Sat 11:00 AM IST**. EP49 once overwrote unpushed commits.

Public deploy: push to `main` -> `.github/workflows/deploy.yml` -> `npm ci && npm run build` -> GitHub Pages artifact.

---

## 6. How we release (end-to-end)

### 6.1 Primary trigger

- **cron-job.org** fires Mon/Wed/Sat **11:00 AM IST = 05:30 UTC**
- POSTs GitHub `repository_dispatch` to `site-staging`
- `event_type`: `scheduled-release`
- Auth: fine-grained PAT scoped to staging (Contents: read/write) - stored in cron-job.org, not in git

GitHub Actions crons in `scheduled-release.yml` are **backups only** (historically 0/30 on-time; multi-hour delay):

- `30 5 * * 1,3,6` (same wall clock as primary)
- `30 7 * * *` daily catch-all

### 6.2 Release job steps (summary)

1. Find first `pending` episode with `release_date <= today IST` (or force via workflow_dispatch / emergency)
2. Pre-flight: branch exists; `.astro`, hero, OG, `episodes.json` exist; no `articles/` or `images/`
3. Rebase episode branch onto main (conflict resolution prefers main for `episodes.json` / `manifest.json`)
4. Merge into staging main (`release: Episode N - Title`)
5. Post-merge validation
6. Reconcile `episodes.json` published flags (and enrich from manifest metadata when present)
7. Regenerate `public/sitemap.xml` via `scripts/generate-sitemap.mjs`
8. Mark manifest episode `published`, set `published_on`, set `tag`; promote next `queued` -> `pending`
9. Tag `release/epNN`, push main+tags, delete episode branch
10. Build `release-clean`, strip staging-only files, Astro build, force-push to public
11. Wait for public Deploy workflow success + live URL HTTP 200
12. Dispatch `linkedin-post` (non-blocking)

### 6.3 Emergency release

Actions -> **Emergency Release** -> Run workflow.

Runs Scheduled Release with `force=true`, then dispatches LinkedIn Post.

### 6.4 Failure / recovery rules

- Failure **after** merge/delete/mark-published but **before** public push: retry may find no pending episode -> use Emergency Release or hand-fix public
- Failed public push skips LinkedIn dispatch
- Missed / failed runs open GitHub issues with labels `missed-release` / `release-failure` / `linkedin-failure`
- Recovery: fix branch or public, re-run Scheduled Release (force only if date still in future)

### 6.5 Past failures to never repeat

1. Episode files on wrong paths (`articles/`, `images/`)
2. Stale `articles/` / `images/` leaking into public (breaks Astro)
3. Manifest `branch` != remote branch name
4. Ambiguous branch delete colliding with tag
5. Force-push / release overwriting unpushed public commits
6. ISO dates in `episodes.json` breaking sitemap
7. Editing stale plain branches `ep50`..`ep57` instead of `release/epNN`

---

## 7. LinkedIn posting (routes, payload, dedup)

### 7.1 Triggers

| Trigger | When |
|---------|------|
| `repository_dispatch` `linkedin-post` | Chained from successful scheduled release (primary) |
| Cron `30 6-11 * * 1,3,6` | Hourly backup 12:00-4:30 PM IST Mon/Wed/Sat |
| `workflow_dispatch` | Manual |

### 7.2 Gate logic

1. Manifest must have an episode with `status=published` and `published_on == today IST`
2. Skip if `linkedin_posted_on == today IST` (dedup)
3. Live article URL must return 200
4. `linkedin_post` text must exist on the manifest entry

To **skip** LinkedIn intentionally: set `linkedin_posted_on` to exact `YYYY-MM-DD` (today or the publish day) before the post workflow runs.

### 7.3 API route and payload that worked

- Endpoint: `POST https://api.linkedin.com/v2/ugcPosts`
- Headers: `Authorization: Bearer $LINKEDIN_ACCESS_TOKEN`, `Content-Type: application/json`, `X-Restli-Protocol-Version: 2.0.0`
- Author: `LINKEDIN_PERSON_URN` (secret)
- `shareMediaCategory`: `ARTICLE`
- `originalUrl`: `https://mimran-khan.github.io/series/demystifying-ai/${slug}` (**no `www.`**)
- Thumbnail: `https://mimran-khan.github.io/og-series-ep${NN}-${slug}.png`
- Success HTTP code: **201**
- After success: write `linkedin_posted_on` to manifest and commit `chore: mark epN linkedin posted on YYYY-MM-DD`

Warm-up: hit LinkedIn share-offsite URL and wait ~45s so the crawler can cache OG.

### 7.4 LinkedIn post text shape

Stored in `manifest.json` -> `episodes[].linkedin_post`. Draft template in `docs/skills/write-series-article.md` section 7.

Rules: Episode N only (no "N/150+"), series blurb once at bottom in `<< ... >>`, 8-10 hashtags, concrete numbers, opinionated hook.

### 7.5 Token lifetime

`LINKEDIN_ACCESS_TOKEN` historically lasts ~60 days and has **no auto-refresh**. HTTP 401 means rotate via LinkedIn developer app using `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET`, then update the staging Actions secret.

---

## 8. Credentials and secrets (names only - never commit values)

### 8.1 GitHub Actions secrets on `mimran-khan/site-staging`

| Secret | Purpose |
|--------|---------|
| `PUBLIC_REPO_PAT` | Force-push release-clean to public `main`; poll public deploy with `gh` |
| `LINKEDIN_ACCESS_TOKEN` | Bearer for `ugcPosts` |
| `LINKEDIN_PERSON_URN` | Author URN for ugcPosts |
| `LINKEDIN_CLIENT_ID` | OAuth app id (token refresh / re-auth) |
| `LINKEDIN_CLIENT_SECRET` | OAuth app secret |

Public repo typically has **no** Actions secrets; deploy uses `GITHUB_TOKEN` + Pages permissions.

### 8.2 External (not in GitHub)

| Credential | Where used | Notes |
|------------|------------|-------|
| Fine-grained PAT (staging Contents R/W) | cron-job.org -> `repository_dispatch` | Not stored in either repo |
| cron-job.org API key / account | Maintain the Mon/Wed/Sat 05:30 UTC job | MCP `user-cronjob-org` may be available in Cursor when authenticated |
| LinkedIn OAuth tokens | Same as Actions secrets | Rotate when 401 |

If any of these were pasted into chat historically, **rotate** them.

### 8.3 Inspect secret names on a machine

```bash
gh secret list -R mimran-khan/site-staging
# values are write-only; never echoed by gh
```

---

## 9. Day-to-day agent workflows (cheat sheet)

### 9.1 Write + queue a new episode

1. Read `docs/skills/write-series-article.md`
2. Confirm Mon/Wed/Sat category matches the calendar date in IST
3. Research; generate hero+OG; write `.astro`; update `episodes.json`
4. Commit on `release/epNN`; push
5. Add / update `manifest.json` entry (`pending` or `queued`), include `linkedin_post`
6. `npm run build` on the branch
7. Show user localhost preview before calling it done
8. Do not post LinkedIn manually unless asked

### 9.2 Ship a non-episode site change live now

1. Commit on staging `main` and push
2. Cherry-pick or mirror commit onto public `main` and push (triggers deploy)
3. Update outstanding release branches if needed so next release keeps the change

### 9.3 Re-test release without LinkedIn

1. Ensure `linkedin_posted_on` is set for that ep/day, or tell the agent "no linkedin post"
2. Use Emergency Release or `workflow_dispatch` on Scheduled Release

### 9.4 Verify production after release

```bash
curl -s -o /dev/null -w "%{http_code}\n" \
  "https://mimran-khan.github.io/series/demystifying-ai/${SLUG}"
gh run list -R mimran-khan/mimran-khan.github.io --branch main --limit 5
gh run list -R mimran-khan/site-staging --limit 10
```

---

## 10. Current series state snapshot

Update this section when the pipeline advances.

- As of late Dec 2026 staging main: **EP1-EP72 published**; LinkedIn posted flags set through EP72 (`agentabstain`, 2026-12-19)
- No `pending` episodes in manifest at that snapshot - next work is planning EP73+ on new `release/epNN` branches + manifest rows
- Cron-job.org primary trigger has been reliable since ~EP50
- Always re-check with:
  ```bash
  jq '[.episodes[] | {ep,slug,status,release_date,linkedin_posted_on}]' manifest.json | tail
  ```

---

## 11. Review checklist (episodes)

- [ ] Fresh topic; weekday matches category
- [ ] Hero 1024x682 + OG 1200x630; EP01 style
- [ ] TL;DR, visuals, Bottom Line, NextEpisodeTeaser, ShareButtons, CTA
- [ ] No em/en dashes; no first person; curly braces escaped in Astro code samples
- [ ] `publishedDate` matches displayed date
- [ ] Category color on back link / CTA / share where applicable
- [ ] Research papers credited + linked
- [ ] No topic overlap with recent published episodes
- [ ] `npm run build` clean
- [ ] Manifest branch name = `release/epNN`
- [ ] LinkedIn post drafted into manifest (posting still requires explicit ask for manual runs)
- [ ] User reviewed locally

---

## 12. What lives where (memory for agents)

| Knowledge | Location |
|-----------|----------|
| This ops handbook | `AGENTS.md` (staging; may appear on public after a release that includes it) |
| Episode writing skill | `docs/skills/write-series-article.md` |
| Episode schedule + LinkedIn bodies | `manifest.json` |
| Published metadata for UI | `src/data/episodes.json` |
| Release automation | `.github/workflows/scheduled-release.yml` |
| LinkedIn automation | `.github/workflows/linkedin-post.yml` |
| Public deploy | public repo `.github/workflows/deploy.yml` |

When uncertain, prefer **live files in staging** over chat memory. Fetch before edit. Never invent credential values.
