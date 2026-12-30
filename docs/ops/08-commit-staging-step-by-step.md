# Commit to staging - exact procedures

## A. Author a new episode on release/epNN

### A1. Sync main

```bash
cd /Users/predatorroxy.macpro/Documents/site-staging
git fetch origin --prune
git checkout main
git pull origin main
```

### A2. Create branch from up-to-date main

```bash
EP=73
SLUG=your-slug
git checkout -b release/ep${EP}
```

Branch name format is literal `release/ep73`. Filenames/tags zero-pad to 2 digits: `ep73` -> `ep73`, `ep7` historically `ep07`.

### A3. Add files at CORRECT paths only

Required on the branch:

- `src/pages/series/demystifying-ai/${SLUG}.astro`
- `public/series/ep$(printf '%02d' $EP)-${SLUG}.png`
- `public/og-series-ep$(printf '%02d' $EP)-${SLUG}.png`
- `src/data/episodes.json` including this episode object

FORBIDDEN directories: `articles/`, `images/`

### A4. Build locally

```bash
npm run build
```

Must exit 0.

### A5. Commit (no Cursor trailer)

```bash
git add src/pages/series/demystifying-ai/${SLUG}.astro \
        public/series/ep$(printf '%02d' $EP)-${SLUG}.png \
        public/og-series-ep$(printf '%02d' $EP)-${SLUG}.png \
        src/data/episodes.json
git commit -m "$(cat <<EOF
feat: package EP${EP} ${SLUG}

EOF
)"
```

Observed history styles: `feat: package EP72 agentabstain`, `feat: EP42 — Google AX...`, `chore: mark ep72 as published`.

### A6. Push branch

```bash
git push -u origin release/ep${EP}
```

### A7. Register in manifest on main

```bash
git checkout main
git pull origin main
# edit manifest.json: add episode object status pending or queued
git add manifest.json
git commit -m "$(cat <<EOF
chore: queue EP${EP} ${SLUG} in manifest

EOF
)"
git push origin main
```

Ensure `branch` field equals `release/ep${EP}` and remote branch exists.

## B. Pipeline / site-wide change on staging main

```bash
git checkout main && git pull origin main
# edit files
git add -A
git commit -m "$(cat <<EOF
fix: describe why

EOF
)"
git push origin main
```

If pending episode branches must inherit the fix before their release, cherry-pick or rebase each `release/epNN` onto new main.

## C. Delete episode branch safely

```bash
git push origin --delete refs/heads/release/ep${EP}
```

Never use ambiguous `git push --delete release/epNN` when a tag of the same name exists.

## D. Commit identity used by GitHub Actions

Workflows set:

- `user.name` = `mimran-khan`
- `user.email` = `mimran-khan@users.noreply.github.com`

Do not rewrite history with Cursor co-author trailers.
