# docs/ops read order (MANDATORY)

Any agent on a new machine MUST read files in this order before editing:

1. `/AGENTS.md` (master index + hard rules)
2. `docs/ops/00-read-order.md` (this file)
3. `docs/ops/01-identity-repos-paths.md`
4. `docs/ops/02-bootstrap-new-machine.md`
5. `docs/ops/03-design-system-tokens.md`
6. `docs/ops/04-component-apis.md`
7. `docs/ops/05-episode-page-anatomy.md`
8. `docs/ops/06-episodes-json-schema.md`
9. `docs/ops/07-manifest-schema.md`
10. `docs/ops/08-commit-staging-step-by-step.md`
11. `docs/ops/09-commit-public-step-by-step.md`
12. `docs/ops/10-release-pipeline-bone-level.md`
13. `docs/ops/11-linkedin-pipeline-bone-level.md`
14. `docs/ops/12-credentials-cron-secrets.md`
15. `docs/ops/13-build-test-validate.md`
16. `docs/ops/14-beyond-code-and-non-series.md`
17. `docs/ops/15-recovery-runbooks.md`
18. `docs/skills/write-series-article.md`
19. `docs/examples/linkedin-post-ep72.txt`

Do not skip. High-level summaries are not enough for this repo.
