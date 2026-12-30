# Bootstrap a brand-new machine (IRONCLAD)

## Prerequisites

- Node.js **20** (workflows pin 20)
- npm
- git
- GitHub CLI `gh` authenticated to an account with access to both repos
- Image resize: macOS `sips` OR Linux ImageMagick `convert`/`identify`
- Optional: Cursor so `AGENTS.md` auto-loads

## Clone (portable - pick YOUR directory)

```bash
mkdir -p "$HOME/src"   # or Documents, or any folder you prefer
cd "$HOME/src"
git clone https://github.com/mimran-khan/site-staging.git
git clone https://github.com/mimran-khan/mimran-khan.github.io.git

export SITE_STAGING="$HOME/src/site-staging"
export SITE_PUBLIC="$HOME/src/mimran-khan.github.io"
```

Put the exports in `~/.zshrc` / `~/.bashrc` if you want them permanent.

## CRITICAL: clone BOTH repos

| Clone | Has app source | Has manifest + release/LinkedIn workflows | Enough alone? |
|-------|----------------|---------------------------------------------|---------------|
| staging | yes | yes | YES for ops |
| public | yes (deployed tree) | no | NO for releases |

## Install + verify staging

```bash
cd "$SITE_STAGING"
npm ci
npm run build    # must exit 0
npm run dev      # http://localhost:4321 by default
```

## Install + verify public

```bash
cd "$SITE_PUBLIC"
npm ci
npm run build
```

## Wire staging `public` remote (recommended)

```bash
cd "$SITE_STAGING"
git remote add public https://github.com/mimran-khan/mimran-khan.github.io.git 2>/dev/null || true
git remote -v
```

## Auth checks

```bash
gh auth status
gh secret list -R mimran-khan/site-staging
# expect names only: PUBLIC_REPO_PAT, LINKEDIN_ACCESS_TOKEN, LINKEDIN_PERSON_URN,
# LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET
```

## First-read ritual

```bash
cd "$SITE_STAGING"
# Read AGENTS.md then docs/ops in the order in docs/ops/00-read-order.md
# ESPECIALLY docs/ops/16-authority-and-conflicts.md
```

## Optional large-push buffer

```bash
git config http.postBuffer 524288000
# Do NOT change user.name / user.email unless user asks.
```

## Hard rules from day one

1. Never commit secret values.
2. Never add `Co-authored-by: Cursor` trailers.
3. Never post to LinkedIn unless user explicitly asks.
4. Never create `articles/` or `images/` for episodes.
5. Before public edits: `git fetch` and treat `origin/main` as truth.
6. Avoid pushes Mon/Wed/Sat ~11:00 AM IST.
7. Prefer ops docs over stale skill §5 (see authority hierarchy).
