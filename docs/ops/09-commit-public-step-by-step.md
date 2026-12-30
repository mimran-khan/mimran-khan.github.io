# Commit to public main - exact procedures (IRONCLAD)

Assume:

```bash
cd "$SITE_PUBLIC"   # your clone of mimran-khan/mimran-khan.github.io
```

## Reality check

Public `main` is regularly force-updated by staging:

```
git push public release-clean:main --force
```

via `PUBLIC_REPO_PAT`.

Public-only commits not present on staging main can be wiped by the next release.

## Safe sync when diverged

```bash
git fetch origin
git status -sb
git branch "backup/local-main-$(date +%Y%m%d%H%M)"
git reset --hard origin/main
```

## Manual hotfix that must survive releases

1. Land change on **staging main** first (`$SITE_STAGING`) and push.
2. Mirror onto public `origin/main` and push (triggers deploy).
3. Update outstanding staging `release/epNN` branches if needed.

## Deploy workflow

Public `.github/workflows/deploy.yml`: push to main -> Node 20 -> `npm ci` -> `npm run build` -> upload `dist` -> deploy-pages.

## Ignore Jekyll noise

Legacy `pages-build-deployment` may fail. Trust Actions "Deploy to GitHub Pages" + live HTTP 200.

## Blackout window

Avoid manual public pushes Mon/Wed/Sat ~11:00 AM IST.
