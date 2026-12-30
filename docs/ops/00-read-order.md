# docs/ops read order (MANDATORY)

Any agent on a new machine MUST read files in this order before editing.

## Authority hierarchy (IRONCLAD)

If documents disagree, obey this order (highest wins):

1. `AGENTS.md` hard rules + this hierarchy
2. `docs/ops/*.md` (especially newer numbered files)
3. Live source code in the repo (`.astro`, workflows, schemas)
4. `docs/skills/write-series-article.md`
5. Chat memory / prior transcripts

**Never** follow skill §5 hand-edit homepage/sitemap/tracker instructions. Those are obsolete. See `docs/ops/16-authority-and-conflicts.md`.

## Read order

1. `/AGENTS.md`
2. `docs/ops/00-read-order.md` (this file)
3. `docs/ops/16-authority-and-conflicts.md`  **read early**
4. `docs/ops/01-identity-repos-paths.md`
5. `docs/ops/02-bootstrap-new-machine.md`
6. `docs/ops/17-series-status-and-backlog.md`
7. `docs/ops/03-design-system-tokens.md`
8. `docs/ops/18-image-generation.md`
9. `docs/ops/04-component-apis.md`
10. `docs/ops/05-episode-page-anatomy.md`
11. `docs/examples/episode-template.astro`  **copy this when creating an episode**
12. `docs/ops/06-episodes-json-schema.md`
13. `docs/ops/07-manifest-schema.md`
14. `docs/ops/08-commit-staging-step-by-step.md`
15. `docs/ops/09-commit-public-step-by-step.md`
16. `docs/ops/10-release-pipeline-bone-level.md`
17. `docs/ops/11-linkedin-pipeline-bone-level.md`
18. `docs/ops/12-credentials-cron-secrets.md`
19. `docs/ops/13-build-test-validate.md`
20. `docs/ops/19-homepage-and-content-collections.md`
21. `docs/ops/14-beyond-code-and-non-series.md`
22. `docs/ops/15-recovery-runbooks.md`
23. `docs/skills/write-series-article.md` (writing + images + LinkedIn text; NOT obsolete site-update steps)
24. `docs/examples/linkedin-post-ep72.txt`

Do not skip. High-level summaries are not enough for this repo.
