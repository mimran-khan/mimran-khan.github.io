# Commit to public main - exact procedures

## Reality check

Public `main` is regularly **force-updated** by staging `scheduled-release.yml`:

```
git push public release-clean:main --force
```

using secret `PUBLIC_REPO_PAT`.

Therefore:

1. Local public clones often diverge (ahead/behind).
2. Public-only commits that are not also on staging main will be wiped on next release.
3. Always `git fetch origin` first.

## Safe sync of a diverged local public clone

```bash
cd /Users/predatorroxy.macpro/Documents/mimran-khan.github.io
git fetch origin
git status -sb
# optional safety branch
git branch backup/local-main-$(date +%Y%m%d%H%M)
git reset --hard origin/main
```

Only reset after confirming unique local commits are either already on origin under another SHA or saved on a backup branch.

## Manual public hotfix that must stay

1. Land the same change on **staging main** first and push.
2. On public (synced to origin/main), copy files or cherry-pick, then:

```bash
git add -A
git commit -m "$(cat <<EOF
docs: describe why

EOF
)"
git push origin main
```

3. Update outstanding `release/epNN` branches on staging so the next release rebase/merge does not drop the change.

## What public deploy does

File: public `.github/workflows/deploy.yml`

- Trigger: push to `main` OR `workflow_dispatch`
- Job build: checkout, Node 20, configure-pages, `npm ci`, `npm run build`, upload artifact path `dist`
- Job deploy: `actions/deploy-pages@v4`, environment `github-pages`
- Permissions: contents read, pages write, id-token write
- Concurrency group `pages`, cancel-in-progress false

## Noise to ignore

Legacy Jekyll `pages-build-deployment` may fail when Pages source is still legacy branch. Real site ships via Actions Deploy workflow. Confirm with live URL HTTP 200.

## Release window blackout

Do not push manual public commits around Mon/Wed/Sat 11:00 AM IST (05:30 UTC). EP49 overwrite incident.
