# Recovery runbooks (bone level)

## R1. Pending episode did not release on schedule

1. Check Actions: staging Scheduled Release runs for today IST
2. Check issue labels `missed-release` / `release-failure`
3. Verify manifest: status pending, release_date <= today, branch field matches remote
4. Verify remote branch exists: `git ls-remote --heads origin release/epNN`
5. Run pre-flight locally against origin branch files
6. Fix files on branch; push
7. Re-run Scheduled Release (force only if date still in future)
8. Or run Emergency Release

## R2. Released on staging but not on public

Symptoms: manifest published, branch deleted, public missing page.

1. On staging main, reconstruct release-clean manually OR cherry-pick episode files onto public
2. Prefer Emergency Release only if still pending (won't help if already published)
3. Manual public path:
   - Ensure staging main has the episode files
   - Copy astro + images + episodes.json reconciliation to a clean public checkout based on origin/main
   - Do NOT copy manifest or staging workflows
   - `npm run build` then push public main
4. Verify live 200
5. Manually run LinkedIn Post workflow if needed

## R3. LinkedIn 401 / not posted

1. Confirm article live 200
2. Confirm manifest has linkedin_post text
3. Confirm linkedin_posted_on is NOT already today
4. Rotate LINKEDIN_ACCESS_TOKEN
5. Re-run LinkedIn Post workflow
6. On 201, ensure chore commit wrote linkedin_posted_on

## R4. Local public diverged after force-push

```bash
cd mimran-khan.github.io
git fetch origin
git branch backup/local-$(date +%Y%m%d%H%M)
git reset --hard origin/main
```

## R5. Accidental articles/ or images/ on branch

```bash
# on the episode branch
git rm -rf articles images
# move any content into src/pages/... and public/...
git commit -m "fix: remove stale articles/images dirs"
git push
```

## R6. Ambiguous branch vs tag delete

```bash
git push origin --delete refs/heads/release/epNN
# tags:
git push origin --delete refs/tags/release/epNN
```

## R7. Sitemap / date parse crash

Ensure episodes.json `date` is like `Dec 19` not `2026-12-19`. Regenerate with `node scripts/generate-sitemap.mjs` on staging.

## R8. Emergency release via gh CLI

```bash
# force next pending regardless of release_date
gh workflow run scheduled-release.yml -R mimran-khan/site-staging -f force=true
gh run watch -R mimran-khan/site-staging

# or one-click wrapper workflow
gh workflow run emergency-release.yml -R mimran-khan/site-staging
```

Only use when a pending episode should ship now. If status is already `published` but public is missing files, Emergency Release will NOT help - use R2.

## R9. Dispatch LinkedIn only

```bash
gh workflow run linkedin-post.yml -R mimran-khan/site-staging
# or
gh api repos/mimran-khan/site-staging/dispatches -f event_type=linkedin-post
```

## R10. Cold machine missing secrets

Docs cannot provide secret values. Owner must supply via `gh secret set` or GitHub UI. Agent may list secret **names** with `gh secret list` only.
