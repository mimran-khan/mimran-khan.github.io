# LinkedIn posting pipeline - bone level

Source: `.github/workflows/linkedin-post.yml`

## Triggers

1. `repository_dispatch` type `linkedin-post` (chained from scheduled-release) - PRIMARY
2. Cron backups Mon/Wed/Sat (UTC):
   - `30 6 * * 1,3,6` through `30 11 * * 1,3,6`
   - = 12:00 PM through 4:30 PM IST hourly
3. `workflow_dispatch` manual

Permissions: contents write, issues write

## Gate step (exact logic)

1. `TODAY_IST=$(TZ=Asia/Kolkata date +'%Y-%m-%d')`
2. Count episodes with `status==published AND published_on==TODAY_IST`
3. If 0 -> skip clean
4. Pick EP (tail -1 if multiple)
5. If `linkedin_posted_on == TODAY_IST` -> skip dedup
6. Curl live article URL; if not 200 -> skip (backup cron retries later)

## Find step

Loads `linkedin_post` text from manifest into `/tmp/post_text.txt`.

If empty -> skip.

## Verify site deployed

Poll article URL up to 15 minutes (30 x 30s) for HTTP 200.

## Warm LinkedIn URL preview cache

1. Hit `https://www.linkedin.com/sharing/share-offsite/?url=ENCODED(ARTICLE_URL)`
2. Curl OG image URL for status
3. `sleep 45`

ARTICLE_URL:

```
https://mimran-khan.github.io/series/demystifying-ai/${SLUG}
```

OG_IMAGE_URL:

```
https://mimran-khan.github.io/og-series-ep${NN}-${SLUG}.png
```

NN = zero-padded ep.

## Post to LinkedIn (exact API)

Endpoint:

```
POST https://api.linkedin.com/v2/ugcPosts
```

Headers:

```
Authorization: Bearer $LINKEDIN_ACCESS_TOKEN
Content-Type: application/json
X-Restli-Protocol-Version: 2.0.0
```

Payload shape (built with jq):

```json
{
  "author": "$LINKEDIN_PERSON_URN",
  "lifecycleState": "PUBLISHED",
  "specificContent": {
    "com.linkedin.ugc.ShareContent": {
      "shareCommentary": { "text": "<full linkedin_post from manifest, rtrimmed>" },
      "shareMediaCategory": "ARTICLE",
      "media": [{
        "status": "READY",
        "originalUrl": "https://mimran-khan.github.io/series/demystifying-ai/SLUG",
        "title": { "text": "<manifest title>" },
        "description": { "text": "<first paragraph heuristic from post text>" },
        "thumbnails": [{ "url": "https://mimran-khan.github.io/og-series-epNN-SLUG.png" }]
      }]
    }
  },
  "visibility": {
    "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"
  }
}
```

Success: HTTP **201**

Failure: exit 1 -> notify-failure may open `linkedin-failure` issue.

## Mark dedup in manifest

```
linkedin_posted_on = TODAY_IST
commit: chore: mark epN linkedin posted on YYYY-MM-DD
git push origin main
```

## Manual skip LinkedIn

Set `linkedin_posted_on` to publish day before workflow runs, OR user says "no linkedin post" and agent must not dispatch/run the workflow.

## Post text template rules

See `docs/skills/write-series-article.md` section 7 and example `docs/examples/linkedin-post-ep72.txt`.

Rules:

- Start: `Episode {NN}: 5-minute read. Zero fluff : {Title}`
- Punchy hook paragraphs
- Key findings bullets with numbers
- Takeaway sentence
- Article URL (no www)
- Closing block once:

```
<< Demystifying AI in 5 Minutes
Research papers, hot topics, new releases. Three times a week (Mon/Wed/Sat). Built for engineers who ship. >>
```

- 8-10 hashtags; base set often includes #AgenticAI #AI #MachineLearning #LLMs #SoftwareEngineering
- No `Episode N/150+` counting

## ShareButtons vs API posting

- In-article ShareButtons = browser `shareArticle` link for readers
- Automation = server-side `ugcPosts` with ARTICLE attachment using secrets

These are different paths. Do not confuse them.

## Token expiry

`LINKEDIN_ACCESS_TOKEN` historically ~60 days, no auto-refresh. HTTP 401 => recreate token via LinkedIn app using CLIENT_ID/SECRET and update Actions secret. Known incident: Nov 9 2026 EP55 miss.
