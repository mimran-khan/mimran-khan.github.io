# Credentials, cron, secrets (names + locations ONLY)

## NEVER do this

- Never commit token values, PATs, client secrets, or cron-job.org API keys into git, AGENTS.md, chat logs intended for commit, or screenshots in the repo.
- If a secret was pasted into chat historically: rotate it.

## GitHub Actions secrets on mimran-khan/site-staging

Inspect names:

```bash
gh secret list -R mimran-khan/site-staging
```

| Secret name | Used by | Purpose |
|-------------|---------|---------|
| `PUBLIC_REPO_PAT` | scheduled-release.yml | Force-push `release-clean` to public main; `gh` polls on public deploy |
| `LINKEDIN_ACCESS_TOKEN` | linkedin-post.yml | Bearer token for `POST /v2/ugcPosts` |
| `LINKEDIN_PERSON_URN` | linkedin-post.yml | `author` field, form `urn:li:person:...` |
| `LINKEDIN_CLIENT_ID` | manual token refresh | LinkedIn developer application |
| `LINKEDIN_CLIENT_SECRET` | manual token refresh | LinkedIn developer application |

Public repo `mimran-khan/mimran-khan.github.io` typically has **zero** repository secrets; deploy uses `GITHUB_TOKEN` + Pages OIDC permissions.

## External credentials (not in GitHub)

| Credential | System | Purpose |
|------------|--------|---------|
| Fine-grained PAT (staging Contents: read/write) | cron-job.org job | Auth for `repository_dispatch` `scheduled-release` |
| cron-job.org account / API key | cron-job.org | Maintain Mon/Wed/Sat 05:30 UTC job |

Cursor may expose MCP namespace `user-cronjob-org` when authenticated; treat as ops console, not a place to store values in git.

## How repository_dispatch is called (shape)

GitHub API:

```
POST /repos/mimran-khan/site-staging/dispatches
Headers: Authorization: Bearer <PAT>, Accept: application/vnd.github+json
Body: {"event_type":"scheduled-release"}
```

LinkedIn chain from Actions uses `GITHUB_TOKEN` via `gh api .../dispatches` with `event_type=linkedin-post` and client_payload ep/slug.

## Rotate LinkedIn token (high level procedure)

1. Use LinkedIn Developer App with CLIENT_ID / CLIENT_SECRET
2. Obtain new access token with posting scopes used by ugcPosts
3. Update Actions secret `LINKEDIN_ACCESS_TOKEN` via GitHub UI or `gh secret set`
4. Re-run LinkedIn Post workflow manually for any missed day
5. Ensure `linkedin_posted_on` only set after confirmed 201

## Local env files

`.env` and `.env.production` are gitignored. Do not create committed env files with secrets.

## LinkedIn token refresh (procedure without storing secrets)

Symptoms: LinkedIn workflow HTTP 401; issue labeled `linkedin-failure`.

1. Open LinkedIn Developer App that owns `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` (values in Actions secrets / password manager - NOT in git).
2. Create a new access token with the same posting scopes previously used for `ugcPosts`.
3. Update staging secret:
   ```bash
   gh secret set LINKEDIN_ACCESS_TOKEN -R mimran-khan/site-staging
   # paste token at prompt; never echo it into shell history files intentionally
   ```
4. Confirm article URL is HTTP 200 and `linkedin_posted_on` is NOT already today.
5. Re-run:
   ```bash
   gh workflow run linkedin-post.yml -R mimran-khan/site-staging
   ```
6. On success HTTP 201, confirm manifest commit `chore: mark epN linkedin posted on YYYY-MM-DD` lands on staging main.

Token historically lasts ~60 days with no auto-refresh.

## cron-job.org

- Job schedule: Mon/Wed/Sat 05:30 UTC
- Body: GitHub `repository_dispatch` `event_type=scheduled-release` to `mimran-khan/site-staging`
- Auth: fine-grained PAT Contents R/W on staging
- Job id / account login are **not** stored in this repo. Retrieve from the owner's cron-job.org account or password manager.
- Cursor MCP `user-cronjob-org` may help if authenticated; otherwise use the website UI.
