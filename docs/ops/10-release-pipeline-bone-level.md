# Scheduled release pipeline - bone level

Source of truth file: `.github/workflows/scheduled-release.yml`

## Triggers (exact)

1. `repository_dispatch` types: `[scheduled-release]`  <-- PRIMARY from cron-job.org
2. `schedule` cron backups:
   - `30 5 * * 1,3,6`  = Mon/Wed/Sat 05:30 UTC = 11:00 AM IST
   - `30 7 * * *`      = daily 07:30 UTC = 1:00 PM IST catch-all
3. `workflow_dispatch` input `force` boolean default false

Permissions: `contents: write`, `issues: write`

Runner: `ubuntu-latest`, Node 20

## External primary trigger (cron-job.org)

- Wall clock: Mon/Wed/Sat 11:00 AM IST = 05:30 UTC
- Action: HTTP POST GitHub API repository_dispatch to `mimran-khan/site-staging`
- Payload field `event_type`: `scheduled-release`
- Auth: fine-grained PAT with Contents read/write on staging only
- PAT + cron-job.org credentials are NOT in git

Why external: GitHub Actions schedule was unreliable (historically 0 of 30 on time, ~5.5h average delay).

## Job `release` step-by-step

### Step: Checkout staging

`actions/checkout@v4` with `fetch-depth: 0` (full history for rebase).

### Step: Setup Node.js 20

### Step: Configure git

```
git config user.name mimran-khan
git config user.email mimran-khan@users.noreply.github.com
git fetch origin --prune
```

### Step: Find next due pending episode (id: find)

Computes:

```
TODAY_IST=$(TZ=Asia/Kolkata date +'%Y-%m-%d')
```

If FORCE_RELEASE true (workflow_dispatch force):

```
first pending branch from manifest
```

Else:

```
first episode where status==pending AND release_date <= TODAY_IST
```

Outputs: `branch`, `ep`, `title`, `slug`, `skip`, `today_ist`

Fails hard if manifest branch missing on `origin/$BRANCH`.

If none due: `skip=true` and exit 0 (then Alert on missed releases may open issues if overdue pending exists but wasn't selected - edge cases).

### Step: Alert on missed releases

If skip true, scans for pending with release_date <= today. Opens/comments GitHub issue labeled `missed-release`, `automation`.

### Step: Pre-flight validation

For branch `$BRANCH`, slug `$SLUG`, ep `$EP`, verify via `git show origin/$BRANCH:PATH`:

| Check | Path / rule |
|-------|-------------|
| Branch exists | `origin/$BRANCH` |
| Astro file | `src/pages/series/demystifying-ai/$SLUG.astro` |
| episodes.json | `src/data/episodes.json` |
| Hero | `public/series/ep$(printf '%02d' $EP)-$SLUG.png` |
| OG | `public/og-series-ep$(printf '%02d' $EP)-$SLUG.png` |
| No stale dir | tree must NOT contain `articles/` |
| No stale dir | tree must NOT contain `images/` |

Any failure -> exit 1 (release aborted BEFORE merge).

### Step: Rebase episode branch onto main

```
git checkout $BRANCH
git rebase origin/main
```

On conflicts: loop up to 10 times preferring **ours** (main base) for `src/data/episodes.json`, `manifest.json`, and any other conflicted files; `git rebase --continue`.

Then `git checkout main`.

### Step: Merge episode into main

```
git merge $BRANCH --no-edit -m "release: Episode $EP - $TITLE"
```

On episodes.json conflict: checkout --ours (main), continue merge.

### Step: Post-merge validation

Filesystem checks that astro, hero, OG, episodes.json exist on main working tree; no `articles/` or `images/` directories.

### Step: Reconcile episodes.json published states

Node script:

1. Load episodes.json + manifest.json
2. Mark `published=true` for every ep whose manifest status is published OR ep == current EP_NUM
3. For any missing published/current ep not in episodes.json, PUSH a new object built from manifest fields (`hook`, `category`, `day`, `date`, `readTime`, `image`) with fallbacks
4. Sort by number
5. Write file; `git add src/data/episodes.json`

### Step: Regenerate sitemap

```
node scripts/generate-sitemap.mjs
git add public/sitemap.xml
```

Sitemap script REQUIRES manifest.json. Builds URL set:

- `/` weekly prio 1.0
- hard-coded blog URLs (loop-engineering, agents-all-the-way-down, deltaforge)
- `/series/demystifying-ai` weekly 0.9
- each published episode `/series/demystifying-ai/{slug}` monthly 0.8

`lastmod` prefers manifest `published_on`, else parses `"Mon D"` style date as year 2026, else today ISO.

### Step: Update manifest

Sets selected episode:

```
status=published
published_on=TODAY_IST
tag=release/epNN   # zero-padded
```

Promotes first `queued` -> `pending`.

Commits: `chore: mark epN as published`

### Step: Tag release

Annotated tag `release/epNN` (zero-padded). Deletes local/remote tag first if exists, recreates.

### Step: Push main, tag, delete episode branch

```
git push origin main --tags
git push origin --delete refs/heads/$BRANCH
```

### Step: Prepare public repo push (release-clean)

```
git checkout -b release-clean
git rm -f scheduled-release.yml linkedin-post.yml keepalive.yml emergency-release.yml manifest.json
git rm -rf articles/ images/   # if present
# KEEP AGENTS.md and docs/
# trim episodes.json to published + next unpublished
git commit -m "release: Episode N - Title"
```

### Step: Pre-push build validation

```
npm ci
npx astro build
```

Failure aborts BEFORE public force-push.

### Step: Final safety check

Assert release-clean tree has NO: `articles/`, `images/`, `manifest.json`, staging workflow filenames.

### Step: Push to public repo (id: public_push)

```
git remote add public https://x-access-token:${PUBLIC_REPO_PAT}@github.com/mimran-khan/mimran-khan.github.io.git
git push public release-clean:main --force
```

Outputs SHA.

### Step: Wait for GitHub Pages deploy

Polls public Actions runs (up to ~10 min) for Deploy to GitHub Pages / pages build success matching push time or SHA.

### Step: Verify live site URL

Polls up to ~10 min:

```
https://mimran-khan.github.io/series/demystifying-ai/${SLUG}
```

Must HTTP 200.

### Step: Trigger LinkedIn post workflow

```
gh api repos/$REPO/dispatches \
  -f event_type=linkedin-post \
  -f client_payload[ep]=N \
  -f client_payload[slug]=SLUG
```

Non-blocking: failure warns only; hourly LinkedIn cron retries.

## Job `notify-failure`

On release failure: create/comment issue labeled `release-failure`, `automation`.

Note: issue body still mentions a 06:05 IST backup that may be stale wording; actual backup crons are 05:30 UTC Mon/Wed/Sat and 07:30 UTC daily.

## Emergency Release workflow

File: `emergency-release.yml`

- Manual only
- Runs `gh workflow run scheduled-release.yml -f force=true`
- Waits for completion
- Then `gh workflow run linkedin-post.yml`

## Keepalive workflow

File: `keepalive.yml`

- Cron `0 1 * * *` daily 01:00 UTC
- `gh api repos/... --jq .pushed_at` to prevent GitHub disabling scheduled workflows after ~60 days inactivity

## Failure modes that need manual recovery

1. Merge+publish succeeded but public force-push failed -> no pending left; use emergency or hand push release-clean logic
2. Public push ok but deploy wait failed -> site may still come up; verify curl; re-run LinkedIn manually if needed
3. Pre-flight fail -> fix branch files, push branch, re-run Scheduled Release
4. Manifest branch name mismatch -> rename remote branch or fix manifest field
