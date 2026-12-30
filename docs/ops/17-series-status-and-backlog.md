# Series status and backlog (IRONCLAD)

## Status as of 2026-12-30 (update when wrong)

| Item | Value |
|------|-------|
| Last published episode | EP72 `agentabstain` (2026-12-19) |
| Manifest pending | none (verify with script below) |
| Manifest queued | none (verify) |
| LinkedIn through EP72 | marked posted |
| Homepage progress UI | hard-codes denominator **72** in places (`index.astro` "N of 72") - if series continues past 72, update those hardcodes |
| EP72 on-page CTA | says series ended - marketing copy; pipeline can still continue |

## Verify live (run on staging clone)

```bash
python3 - <<'PY'
import json
from pathlib import Path
m=json.load(open('manifest.json'))
eps=json.load(open('src/data/episodes.json'))
print('manifest last', m['episodes'][-1]['ep'], m['episodes'][-1]['status'], m['episodes'][-1].get('linkedin_posted_on'))
print('pending', [(e['ep'], e['slug'], e.get('release_date'), e['branch']) for e in m['episodes'] if e['status']=='pending'])
print('queued', [(e['ep'], e['slug'], e.get('release_date')) for e in m['episodes'] if e['status']=='queued'])
print('episodes.json count', len(eps), 'published', sum(1 for e in eps if e['published']), 'unpublished', sum(1 for e in eps if not e['published']))
print('last episodes.json', eps[-1])
PY
```

## What to write next

Committed docs do **not** contain a secret topic backlog. On a new machine:

1. Ask the user for the next topic OR
2. If user says "continue series", propose candidates using freshness rules from the skill (new release this week / paper last 1-2 months / hot topic trending)
3. Confirm Mon/Wed/Sat category match before writing
4. Check overlap against published titles in `episodes.json`

Do not invent a release date or LinkedIn post without user confirmation when restarting after a finale episode.

## If continuing past EP72

1. Add `release/ep73` (etc.) on staging
2. Append `episodes.json` entry (`published: false` until release)
3. Append `manifest.json` entry (`pending` or `queued`)
4. Update homepage hard-coded `72` denominators if still present
5. Soften EP72 "last episode" CTA only if user asks (optional)
