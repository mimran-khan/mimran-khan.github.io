# AGENTS.md — Imran Khan site (IRONCLAD)

> **Cold-start contract:** An agent with zero chat history, after reading this file and every `docs/ops/*` file in order, MUST be able to ship a series episode on staging without guessing.
> If anything here conflicts with older notes or the writing skill, obey the authority hierarchy below.

Live: https://mimran-khan.github.io  
Staging (ops source of truth): https://github.com/mimran-khan/site-staging  
Public (Pages): https://github.com/mimran-khan/mimran-khan.github.io

---

## 0. Authority hierarchy (highest wins)

1. `AGENTS.md` hard rules + this hierarchy
2. `docs/ops/*.md`
3. Live repo source (`.astro`, workflows, JSON)
4. `docs/skills/write-series-article.md`
5. Chat / memory

**Obsolete on purpose:** skill instructions to hand-edit homepage slider, series index arrays, previous teaser HTML, tracker JSON, or sitemap as the primary path. See `docs/ops/16-authority-and-conflicts.md`.

---

## 1. Mandatory reading order

- [`docs/ops/00-read-order.md`](docs/ops/00-read-order.md)
- [`docs/ops/01-identity-repos-paths.md`](docs/ops/01-identity-repos-paths.md)
- [`docs/ops/02-bootstrap-new-machine.md`](docs/ops/02-bootstrap-new-machine.md)
- [`docs/ops/03-design-system-tokens.md`](docs/ops/03-design-system-tokens.md)
- [`docs/ops/04-component-apis.md`](docs/ops/04-component-apis.md)
- [`docs/ops/05-episode-page-anatomy.md`](docs/ops/05-episode-page-anatomy.md)
- [`docs/ops/06-episodes-json-schema.md`](docs/ops/06-episodes-json-schema.md)
- [`docs/ops/07-manifest-schema.md`](docs/ops/07-manifest-schema.md)
- [`docs/ops/08-commit-staging-step-by-step.md`](docs/ops/08-commit-staging-step-by-step.md)
- [`docs/ops/09-commit-public-step-by-step.md`](docs/ops/09-commit-public-step-by-step.md)
- [`docs/ops/10-release-pipeline-bone-level.md`](docs/ops/10-release-pipeline-bone-level.md)
- [`docs/ops/11-linkedin-pipeline-bone-level.md`](docs/ops/11-linkedin-pipeline-bone-level.md)
- [`docs/ops/12-credentials-cron-secrets.md`](docs/ops/12-credentials-cron-secrets.md)
- [`docs/ops/13-build-test-validate.md`](docs/ops/13-build-test-validate.md)
- [`docs/ops/14-beyond-code-and-non-series.md`](docs/ops/14-beyond-code-and-non-series.md)
- [`docs/ops/15-recovery-runbooks.md`](docs/ops/15-recovery-runbooks.md)
- [`docs/ops/16-authority-and-conflicts.md`](docs/ops/16-authority-and-conflicts.md)
- [`docs/ops/17-series-status-and-backlog.md`](docs/ops/17-series-status-and-backlog.md)
- [`docs/ops/18-image-generation.md`](docs/ops/18-image-generation.md)
- [`docs/ops/19-homepage-and-content-collections.md`](docs/ops/19-homepage-and-content-collections.md)
- [`docs/examples/episode-template.astro`](docs/examples/episode-template.astro) — copy this when creating an episode
- [`docs/skills/write-series-article.md`](docs/skills/write-series-article.md) — writing voice/images/LinkedIn text (NOT stale §5 site edits)
- [`docs/examples/linkedin-post-ep72.txt`](docs/examples/linkedin-post-ep72.txt)

---

## 2. Hard rules (memorize)

1. Clone **both** repos. Public alone has no `manifest.json` / release workflows.
2. Author episodes + pipeline on **staging**. Public `main` is force-pushed by releases.
3. Branch name **`release/epNN`**. Manifest `branch` must match remote exactly.
4. Paths: `src/pages/series/demystifying-ai/{slug}.astro`, `public/series/epNN-slug.png`, `public/og-series-epNN-slug.png`. Never `articles/` or `images/`.
5. Start new episodes from `docs/examples/episode-template.astro`.
6. Wire UI via `src/data/episodes.json` + `<NextEpisodeTeaser current={N} />`. Do not hand-edit homepage series markup.
7. `episodes.json` `date` uses `"Dec 19"` style — never ISO.
8. Schedule IST: Mon `hot-topic` (green), Wed `research-paper` (violet), Sat `new-release` (cyan).
9. No em-dash / en-dash in site copy.
10. No `Co-authored-by: Cursor` trailers.
11. Do not post LinkedIn unless user explicitly asks. Skip with `linkedin_posted_on: YYYY-MM-DD`.
12. Never commit secret values. Names live in `docs/ops/12-credentials-cron-secrets.md`.
13. Escape literal `{` `}` in `.astro` code samples or build breaks.
14. Unreleased teasers: **Upcoming** only — never category labels.
15. Show localhost preview before pushing episode branches.
16. Keep `AGENTS.md` + `docs/` through release-clean (do not strip them).
17. Paths like `/Users/...` in old notes are examples — use `$SITE_STAGING` / `$SITE_PUBLIC`.
18. EP72 "series closes" is page copy, not a pipeline hard-stop. Ask user before EP73+.
19. If ep number > 72, update homepage hard-coded `72` denominators.
20. When docs change, update the matching `docs/ops/*` in the same commit.

---

## 3. Cold-start capability matrix

| Task | Docs-only? | Where |
|------|------------|-------|
| Clone, `npm ci`, build, dev :4321 | YES | ops/02 |
| Understand force-push / two-repo danger | YES | ops/09, ops/10 |
| Ship new episode branch + manifest | YES | template + ops/05-08 + skill writing sections |
| Match design tokens / badges | YES | ops/03 |
| Produce hero/OG exact pixels | YES | ops/18 |
| Release + recover + emergency CLI | YES | ops/10, ops/15 |
| LinkedIn post/skip + token refresh steps | YES (values need human) | ops/11, ops/12 |
| Beyond Code safe wording | YES | ops/14 |
| Homepage experience/projects edits | YES | ops/19 |
| Choose next topic without user | NO — ask user or propose under ops/17 rules | ops/17 |
| Read secret values from git | NO — impossible by design | ops/12 |

---

## 4. Bootstrap (portable)

```bash
mkdir -p "$HOME/src" && cd "$HOME/src"
git clone https://github.com/mimran-khan/site-staging.git
git clone https://github.com/mimran-khan/mimran-khan.github.io.git
export SITE_STAGING="$HOME/src/site-staging"
export SITE_PUBLIC="$HOME/src/mimran-khan.github.io"
cd "$SITE_STAGING" && npm ci && npm run build
# then read docs/ops/00-read-order.md completely
```

Node **20**. `npm run build` = `astro check && astro build`.

---

## 5. Episode ship loop (mental model)

```
copy docs/examples/episode-template.astro
  -> write content + images (ops/18)
  -> update episodes.json (published:false)
  -> commit on release/epNN + push
  -> manifest entry on staging main (pending/queued + linkedin_post)
  -> npm run build + user preview
  -> cron/dispatch scheduled-release
  -> preflight -> rebase -> merge -> reconcile -> sitemap
  -> publish mark -> tag -> delete branch
  -> release-clean (keep AGENTS.md/docs) -> build -> force-push public
  -> live 200 -> linkedin-post (unless skipped)
```

---

## 6. Design one-liner

- Tokens: `src/styles/global.css` (`#0d1117` bg, `#3fb950` green)
- Hero 1024x682 / OG 1200x630 / EP01 reference composition
- Page: BaseLayout -> hero -> TL;DR -> visuals -> Bottom Line -> NextEpisodeTeaser -> CTA

---

## 7. Verify series state (staging)

```bash
python3 - <<'PY'
import json
m=json.load(open('manifest.json'))
eps=json.load(open('src/data/episodes.json'))
print('last manifest', m['episodes'][-1]['ep'], m['episodes'][-1]['status'], m['episodes'][-1].get('linkedin_posted_on'))
print('pending', [(e['ep'], e['slug'], e.get('release_date')) for e in m['episodes'] if e['status']=='pending'])
print('queued', [(e['ep'], e['slug']) for e in m['episodes'] if e['status']=='queued'])
print('episodes.json', len(eps), 'unpublished', [e['number'] for e in eps if not e['published']])
PY
```

Snapshot note (update when wrong): as of 2026-12-30, EP1-72 published; no pending; EP73+ requires user topic. Details: `docs/ops/17-series-status-and-backlog.md`.

---

## 8. Maintenance

Any workflow/schema/design/commit-procedure change MUST update the matching `docs/ops/*.md` in the same commit. Re-run a cold-start read of AGENTS.md after large doc edits.
