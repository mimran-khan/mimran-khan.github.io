# `manifest.json` schema (staging only, bone level)

## Top-level keys

| Key | Example / meaning |
|-----|-------------------|
| `schedule` | `["monday","wednesday","saturday"]` |
| `timezone` | `"IST (UTC+5:30)"` |
| `release_cron_utc` | human string documenting crons |
| `linkedin_cron_utc` | human string documenting LinkedIn crons |
| `episodes` | array of episode release records |

## Episode object fields

| Field | Type | When set | Rules |
|-------|------|----------|-------|
| `ep` | number | always | Episode number |
| `branch` | string | always | MUST be `release/epNN` for modern eps (NOT bare `epNN`). Must exist on remote before release |
| `slug` | string | always | Matches astro filename |
| `title` | string | always | |
| `status` | string | always | `queued` OR `pending` OR `published` |
| `release_date` | string | before release | `YYYY-MM-DD` IST calendar date gate |
| `published_on` | string | after release | `YYYY-MM-DD` IST set by workflow |
| `tag` | string | after release | `release/epNN` annotated tag name |
| `linkedin_post` | string | before LinkedIn | Full post body; multiline |
| `linkedin_posted_on` | string | after LinkedIn OR skip | Exact `YYYY-MM-DD`; dedup key |
| `hook` | string | recommended | Used when reconcile adds missing eps to episodes.json |
| `category` | string | recommended | `hot-topic` OR `research-paper` OR `new-release` |
| `day` | string | recommended | `Mon`/`Wed`/`Sat` |
| `date` | string | recommended | `"Dec 19"` style |
| `readTime` | string | recommended | `"5 min"` |
| `image` | string | recommended | `/series/epNN-slug.png` |

## Status state machine

```
queued  --(promoted after prior publish)-->  pending  --(successful scheduled release)-->  published
```

- Only **pending** episodes are candidates.
- Due rule: `release_date <= today_IST` unless `force=true`.
- `queued` never fires.
- After publish, first `queued` (array order) is promoted to `pending`.

## Skip LinkedIn without deleting post text

Set `linkedin_posted_on` to exact `YYYY-MM-DD` (today IST or publish day) BEFORE the LinkedIn workflow runs.

## Example pending entry (template)

```json
{
  "ep": 73,
  "branch": "release/ep73",
  "slug": "your-slug",
  "title": "Your Title",
  "status": "pending",
  "release_date": "2026-12-21",
  "hook": "One line hook.",
  "category": "hot-topic",
  "day": "Mon",
  "date": "Dec 21",
  "readTime": "5 min",
  "image": "/series/ep73-your-slug.png",
  "linkedin_post": "Episode 73: 5-minute read. Zero fluff : Your Title\n\n..."
}
```

## Inspection

```bash
python3 - <<'PY'
import json
m=json.load(open('manifest.json'))
for e in m['episodes']:
    if e['status']!='published':
        print(e['ep'], e['status'], e.get('release_date'), e['branch'], e['slug'])
PY
```
