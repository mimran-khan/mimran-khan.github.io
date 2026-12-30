# AGENTS.md — Imran Khan site (IRONCLAD)

> **Cold-start contract:** An agent with zero chat history, after reading this file and every `docs/ops/*` file in order, then passing `node scripts/docs-selftest.mjs`, MUST be able to ship a series episode on staging without guessing.
> If anything conflicts with older notes or the writing skill, obey the authority hierarchy.

Live: https://mimran-khan.github.io  
Staging (**private** ops source of truth): https://github.com/mimran-khan/site-staging  
Public (Pages): https://github.com/mimran-khan/mimran-khan.github.io

---

## 0. Authority hierarchy (highest wins)

1. `AGENTS.md` hard rules + this hierarchy
2. `docs/ops/*.md`
3. Live repo source (`.astro`, workflows, JSON)
4. `docs/skills/write-series-article.md`
5. Chat / memory

Obsolete: skill instructions to hand-edit homepage slider, series index arrays, previous teaser HTML, tracker JSON, or sitemap as the primary path. See `docs/ops/16-authority-and-conflicts.md`.

---

## 1. Mandatory reading order

Follow `docs/ops/00-read-order.md` exactly. Index:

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
- [`docs/ops/20-cold-start-selftest.md`](docs/ops/20-cold-start-selftest.md)
- [`docs/ops/21-human-vault-and-access.md`](docs/ops/21-human-vault-and-access.md)

Examples:

- [`docs/examples/decision-table-snippet.html`](docs/examples/decision-table-snippet.html)
- [`docs/examples/episode-template.astro`](docs/examples/episode-template.astro)
- [`docs/examples/linkedin-post-ep72.txt`](docs/examples/linkedin-post-ep72.txt)
- [`docs/examples/manifest-episode.pending.json`](docs/examples/manifest-episode.pending.json)

- [`docs/skills/write-series-article.md`](docs/skills/write-series-article.md)
- [`scripts/docs-selftest.mjs`](scripts/docs-selftest.mjs) — run after reading ops/20

---

## 2. Hard rules (memorize)

1. Clone **both** repos. Staging is private; public alone lacks manifest/workflows.
2. First verify: `node scripts/docs-selftest.mjs` must PASS.
3. Author episodes + pipeline on **staging**. Public `main` is force-pushed by releases.
4. Branch name **`release/epNN`**. Manifest `branch` must match remote.
5. Paths: `src/pages/series/demystifying-ai/{slug}.astro`, `public/series/epNN-slug.png`, `public/og-series-epNN-slug.png`. Never `articles/` or `images/`.
6. Start from `docs/examples/episode-template.astro`. Manifest row from `docs/examples/manifest-episode.pending.json`.
7. Wire UI via `src/data/episodes.json` + `<NextEpisodeTeaser current={N} />`.
8. `episodes.json` `date` uses `"Dec 19"` style — never ISO.
9. Schedule IST: Mon `hot-topic`, Wed `research-paper`, Sat `new-release`.
10. No em-dash / en-dash in site copy.
11. No `Co-authored-by: Cursor` trailers.
12. Do not post LinkedIn unless user explicitly asks. Skip with `linkedin_posted_on`.
13. Never commit secret values. Human vault map: `docs/ops/21-human-vault-and-access.md`.
14. Escape literal braces in `.astro` code samples.
15. Unreleased teasers: **Upcoming** only.
16. Show localhost preview before pushing episode branches.
17. Keep `AGENTS.md` + `docs/` on public (release-clean asserts this).
18. Use `$SITE_STAGING` / `$SITE_PUBLIC` — never require one Mac home path.
19. EP72 finale copy is not a pipeline hard-stop. Ask user before EP73+.
20. If ep > 72, update homepage hard-coded `72` denominators.
21. After ops/docs changes: update matching files + keep `scripts/docs-selftest.mjs` `requiredDocs` in sync + re-run selftest in the same commit.

---

## 3. Cold-start capability matrix

| Task | Docs-only? | Where |
|------|------------|-------|
| Prove pack integrity | YES | `node scripts/docs-selftest.mjs` |
| Clone/build (private staging needs gh auth) | YES | ops/02, ops/21 |
| Ship episode branch + manifest | YES | template + examples + ops/05-08 |
| Design tokens / images | YES | ops/03, ops/18 |
| Release / LinkedIn / recover | YES | ops/10-12, ops/15 |
| Secret **values** / cron job id | NO — human vault | ops/21 |
| Next topic choice | NO — ask user | ops/17 |

---

## 4. Bootstrap (portable)

```bash
mkdir -p "$HOME/src" && cd "$HOME/src"
# staging is PRIVATE — gh auth required
gh auth login
git clone https://github.com/mimran-khan/site-staging.git
git clone https://github.com/mimran-khan/mimran-khan.github.io.git
export SITE_STAGING="$HOME/src/site-staging"
export SITE_PUBLIC="$HOME/src/mimran-khan.github.io"
cd "$SITE_STAGING"
npm ci
npm run build
node scripts/docs-selftest.mjs
# then read docs/ops/00-read-order.md completely
```

Node **20**.

---

## 5. Episode ship loop

```
docs-selftest PASS
  -> copy docs/examples/episode-template.astro
  -> images (ops/18) + episodes.json
  -> commit release/epNN
  -> manifest from docs/examples/manifest-episode.pending.json
  -> build + user preview
  -> scheduled-release / emergency
  -> live 200 -> linkedin-post unless skipped
```

---

## 6. Design one-liner

Tokens in `global.css`; hero 1024x682; OG 1200x630; EP01 reference; BaseLayout -> TL;DR -> visuals -> Bottom Line -> NextEpisodeTeaser -> CTA. Decision tables: `docs/examples/decision-table-snippet.html`.

---

## 7. Verify series state (staging)

```bash
python3 - <<'PY'
import json
m=json.load(open('manifest.json'))
eps=json.load(open('src/data/episodes.json'))
print('last', m['episodes'][-1]['ep'], m['episodes'][-1]['status'], m['episodes'][-1].get('linkedin_posted_on'))
print('pending', [(e['ep'], e['slug'], e.get('release_date')) for e in m['episodes'] if e['status']=='pending'])
print('queued', [(e['ep'], e['slug']) for e in m['episodes'] if e['status']=='queued'])
PY
```

As of 2026-12-30: EP1-72 published; no pending; EP73+ needs user topic. See ops/17.

---

## 8. Maintenance (docs changes)

Same commit must:

1. Update the relevant `docs/ops/*.md` / examples / skill
2. Update `docs/ops/00-read-order.md` if a new mandatory file was added
3. Update `requiredDocs` in `scripts/docs-selftest.mjs`
4. Run `node scripts/docs-selftest.mjs` and ensure PASS
5. Mirror docs to public if the change should cold-start public clones immediately (staging release also carries AGENTS.md/docs forward)
