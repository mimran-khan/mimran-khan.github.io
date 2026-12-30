# `src/data/episodes.json` schema (bone level)

## Shape

Top-level: **JSON array** of objects, sorted ascending by `number`.

## Fields (every object)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `number` | number | yes | Sequential integer episode id |
| `slug` | string | yes | kebab-case; MUST equal filename without `.astro` |
| `title` | string | yes | Display title |
| `hook` | string | yes | One-line teaser used by NextEpisodeTeaser / cards |
| `category` | string | yes | Exactly one of: `hot-topic`, `research-paper`, `new-release` |
| `day` | string | yes | Short weekday matching schedule: `Mon` / `Wed` / `Sat` (verify against calendar) |
| `date` | string | yes | Display date like `"Dec 19"` or `"Jul 6"` - **NOT ISO** (`2026-12-19` crashed sitemap historically) |
| `readTime` | string | yes | Usually `"5 min"` |
| `published` | boolean | yes | `true` only when live / released; teaser uses this |
| `image` | string | yes | Path starting with `/`, e.g. `/series/ep72-agentabstain.png` |

## Example (EP72)

```json
{
  "number": 72,
  "slug": "agentabstain",
  "title": "AgentAbstain: Do Agents Know When Not to Act?",
  "hook": "NeurIPS 2026 oral. Best frontier agent: 59.5% paired accuracy. Scaling task success does not teach stopping.",
  "category": "research-paper",
  "day": "Sat",
  "date": "Dec 19",
  "readTime": "5 min",
  "published": true,
  "image": "/series/ep72-agentabstain.png"
}
```

## Who reads it

- `NextEpisodeTeaser.astro`
- Homepage series slider / Up Next (data-driven)
- Series index
- Release reconcile step
- `scripts/generate-sitemap.mjs` (published entries)
- Public `release-clean` trims array to published + next unpublished only

## Public trim algorithm (from scheduled-release.yml)

```js
const firstUnpublished = eps.findIndex(e => !e.published);
const keepUpTo = firstUnpublished >= 0 ? firstUnpublished + 1 : eps.length;
const filtered = eps.slice(0, keepUpTo);
```

So public `episodes.json` may contain exactly one trailing unpublished Up Next entry.

## Editing rules

1. On an unreleased episode branch, add/update the object; usually `published: false` until release reconcile sets true.
2. After release, staging main has all published `true` for released eps.
3. Never invent ISO in `date`.
4. Keep `day` consistent with `release_date` weekday in IST.
