# Bootstrap a brand-new machine (exact)

## Prerequisites

- Node.js **20** (workflows pin 20)
- npm (comes with Node)
- git
- GitHub CLI `gh` authenticated to an account with access to both private staging (if private) and public repos
- macOS: `sips` for image resize (Linux: use ImageMagick `convert` with same dimensions)
- Optional: Cursor with this repo open so `AGENTS.md` auto-loads

## Clone

```bash
mkdir -p ~/Documents
cd ~/Documents
git clone https://github.com/mimran-khan/site-staging.git
git clone https://github.com/mimran-khan/mimran-khan.github.io.git
```

## Install + verify staging

```bash
cd ~/Documents/site-staging
npm ci
npm run build
# must exit 0
npm run dev
# open http://localhost:4321
```

## Install + verify public

```bash
cd ~/Documents/mimran-khan.github.io
npm ci
npm run build
```

## Wire staging `public` remote (recommended)

```bash
cd ~/Documents/site-staging
git remote add public https://github.com/mimran-khan/mimran-khan.github.io.git
# if already exists: git remote -v
```

## Auth checks

```bash
gh auth status
gh secret list -R mimran-khan/site-staging
# expect names: PUBLIC_REPO_PAT, LINKEDIN_ACCESS_TOKEN, LINKEDIN_PERSON_URN,
#               LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET
# values are NEVER printable
```

## First-read ritual (do not skip)

```bash
cd ~/Documents/site-staging
less AGENTS.md
ls docs/ops
# read every docs/ops/*.md in numeric order
```

## Optional large-push buffer (only if HTTPS push fails on size)

```bash
git config http.postBuffer 524288000
# Do NOT change user.name / user.email unless user asks.
# Release automation uses: mimran-khan / mimran-khan@users.noreply.github.com
```

## Hard rules from day one

1. Never commit secret values.
2. Never add `Co-authored-by: Cursor` trailers.
3. Never post to LinkedIn unless user explicitly asks.
4. Never create `articles/` or `images/` directories for episodes.
5. Before editing public `main`: `git fetch origin && git status -sb` and treat `origin/main` as truth (releases force-push).
6. Avoid pushes Mon/Wed/Sat ~11:00 AM IST.
