# AGENTS.md — Imran Khan site (COMPLETE OPS BIBLE)

> **This is not a summary.** It is the entrypoint to bone-level documentation.
> On any new machine, an agent MUST load this file and then read every file under `docs/ops/` in numeric order before changing code, git, releases, or LinkedIn.

Live site: https://mimran-khan.github.io  
Staging (ops source of truth): https://github.com/mimran-khan/site-staging  
Public (Pages): https://github.com/mimran-khan/mimran-khan.github.io

---

## 0. Mandatory reading order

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
- [`docs/skills/write-series-article.md`](docs/skills/write-series-article.md) — full episode writing skill (was `.cursor/skills/`, gitignored there)
- [`docs/examples/linkedin-post-ep72.txt`](docs/examples/linkedin-post-ep72.txt) — real LinkedIn post body example

If you only skim this AGENTS.md and skip `docs/ops/*`, you will break the release pipeline.

---

## 1. Hard rules (memorize)

1. **Two repos.** Author episodes + pipeline on **staging**. Public `main` is force-pushed by releases.
2. Episode branch name is **`release/epNN`**, never bare `epNN`. Manifest `branch` must match remote.
3. Episode files live at `src/pages/series/demystifying-ai/{slug}.astro` + `public/series/...` + `public/og-series-...`. **Never** `articles/` or `images/`.
4. `episodes.json` dates use `"Dec 19"` style — **not ISO**.
5. Schedule IST: Mon hot-topic (green), Wed research-paper (violet), Sat new-release (cyan). Verify weekday.
6. No em-dash / en-dash anywhere in site copy. Use `-`.
7. No `Co-authored-by: Cursor` commit trailers.
8. Do **not** post to LinkedIn unless user explicitly asks. Skip via `linkedin_posted_on: YYYY-MM-DD`.
9. Never commit secret **values**. Secret **names** are documented in `docs/ops/12-credentials-cron-secrets.md`.
10. Before public edits: `git fetch` and treat `origin/main` as truth. Avoid Mon/Wed/Sat 11:00 AM IST pushes.
11. Escape literal `{` `}` in `.astro` code samples or build breaks.
12. Unreleased teasers show **Upcoming** only — never category labels.
13. Show user localhost preview before pushing new episode branches.
14. Keep `AGENTS.md` + `docs/` on both repos; release-clean must not delete them.

---

## 2. What lives where (quick map)

| Need | Open |
|------|------|
| New machine clone/install | `docs/ops/02-bootstrap-new-machine.md` |
| Exact paths, remotes, routes, nav | `docs/ops/01-identity-repos-paths.md` |
| Colors, fonts, hero/OG pixels, CSS tokens | `docs/ops/03-design-system-tokens.md` |
| BaseLayout / ShareButtons / NextEpisodeTeaser props | `docs/ops/04-component-apis.md` |
| Episode `.astro` section order + writing rules | `docs/ops/05-episode-page-anatomy.md` + skill |
| `episodes.json` fields | `docs/ops/06-episodes-json-schema.md` |
| `manifest.json` fields + status machine | `docs/ops/07-manifest-schema.md` |
| git commit/push on staging | `docs/ops/08-commit-staging-step-by-step.md` |
| git commit/push on public | `docs/ops/09-commit-public-step-by-step.md` |
| Every release workflow step | `docs/ops/10-release-pipeline-bone-level.md` |
| Every LinkedIn workflow step + ugcPosts payload | `docs/ops/11-linkedin-pipeline-bone-level.md` |
| Secrets + cron-job.org | `docs/ops/12-credentials-cron-secrets.md` |
| build/test grep gates | `docs/ops/13-build-test-validate.md` |
| Beyond Code / blogs / research | `docs/ops/14-beyond-code-and-non-series.md` |
| Breakage recovery | `docs/ops/15-recovery-runbooks.md` |

---

## 3. Bootstrap (minimal)

```bash
git clone https://github.com/mimran-khan/site-staging.git
git clone https://github.com/mimran-khan/mimran-khan.github.io.git
cd site-staging && npm ci && npm run build
# then read docs/ops/00-read-order.md and continue
```

Node **20**. Commands: `npm run dev` | `npm run build` (`astro check && astro build`).

---

## 4. Release one-liner (mental model)

```
manifest pending + release/epNN branch
  -> cron-job.org repository_dispatch scheduled-release (05:30 UTC Mon/Wed/Sat)
  -> preflight -> rebase -> merge -> reconcile episodes.json -> sitemap
  -> mark published -> tag -> delete branch
  -> release-clean strip (keep AGENTS.md/docs) -> astro build
  -> force-push public main via PUBLIC_REPO_PAT
  -> wait deploy + live 200
  -> dispatch linkedin-post -> ugcPosts 201 -> linkedin_posted_on
```

Full step tables: `docs/ops/10-release-pipeline-bone-level.md` and `docs/ops/11-linkedin-pipeline-bone-level.md`.

---

## 5. Design one-liner (mental model)

- Tokens in `src/styles/global.css` (`--color-bg` 13 17 23 = `#0d1117`, green 63 185 80 = `#3fb950`)
- Hero 1024x682, OG 1200x630, EP01 reference composition
- Episode page: BaseLayout -> hero -> TL;DR -> visual sections -> Bottom Line -> NextEpisodeTeaser -> CTA
- Category colors drive borders/badges; unpublished = yellow Upcoming only

Full: `docs/ops/03-design-system-tokens.md`, `docs/ops/05-episode-page-anatomy.md`.

---

## 6. Current snapshot (update when pipeline advances)

- As of late Dec 2026: EP1–EP72 published on staging; LinkedIn marked through EP72 (`agentabstain`, 2026-12-19)
- Next work: create `release/ep73+` + manifest rows (`queued`/`pending`)
- Re-check live:

```bash
python3 - <<'PY'
import json
m=json.load(open('manifest.json'))
print('pending', [(e['ep'], e['slug'], e.get('release_date')) for e in m['episodes'] if e['status']=='pending'])
print('queued', [(e['ep'], e['slug']) for e in m['episodes'] if e['status']=='queued'])
print('last', m['episodes'][-1]['ep'], m['episodes'][-1]['status'], m['episodes'][-1].get('linkedin_posted_on'))
PY
```

---

## 7. Maintenance rule for this documentation

When you change workflows, secrets, schemas, design tokens, or commit procedures: **update the matching `docs/ops/*.md` in the same PR/commit** and bump any stale snapshot in section 6. Do not leave AGENTS.md as a high-level orphan.
