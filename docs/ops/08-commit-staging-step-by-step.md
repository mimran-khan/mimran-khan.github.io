# Commit to staging - exact procedures (IRONCLAD)

Assume:

```bash
cd "$SITE_STAGING"   # your clone of mimran-khan/site-staging
```

## A. Author a new episode on release/epNN

### A1. Sync main

```bash
git fetch origin --prune
git checkout main
git pull origin main
```

### A2. Create branch

```bash
EP=73
SLUG=your-slug
git checkout -b release/ep${EP}
```

### A3. Create files from template

```bash
NN=$(printf '%02d' "$EP")
cp docs/examples/episode-template.astro "src/pages/series/demystifying-ai/${SLUG}.astro"
# edit placeholders; set category colors; write content
# add hero + OG per docs/ops/18-image-generation.md
# update src/data/episodes.json
```

Required paths:

- `src/pages/series/demystifying-ai/${SLUG}.astro`
- `public/series/ep${NN}-${SLUG}.png`
- `public/og-series-ep${NN}-${SLUG}.png`
- `src/data/episodes.json`

FORBIDDEN: `articles/`, `images/`

### A4. Build

```bash
npm run build
```

### A5. Commit (no Cursor trailer)

```bash
git add "src/pages/series/demystifying-ai/${SLUG}.astro" \
        "public/series/ep${NN}-${SLUG}.png" \
        "public/og-series-ep${NN}-${SLUG}.png" \
        src/data/episodes.json
git commit -m "$(cat <<EOF
feat: package EP${EP} ${SLUG}

EOF
)"
```

### A6. Push branch

```bash
git push -u origin "release/ep${EP}"
```

### A7. Register manifest on main

```bash
git checkout main
git pull origin main
# edit manifest.json
git add manifest.json
git commit -m "$(cat <<EOF
chore: queue EP${EP} ${SLUG} in manifest

EOF
)"
git push origin main
```

`branch` field MUST equal `release/ep${EP}` and remote branch must exist.

## B. Site-wide / pipeline change on main

```bash
git checkout main && git pull origin main
# edit
git add -A
git commit -m "$(cat <<EOF
fix: describe why

EOF
)"
git push origin main
```

Propagate to outstanding `release/epNN` branches if they must ship with the fix.

## C. Delete episode branch safely

```bash
git push origin --delete "refs/heads/release/ep${EP}"
```

## D. Actions commit identity

Workflows use `mimran-khan` / `mimran-khan@users.noreply.github.com`.
