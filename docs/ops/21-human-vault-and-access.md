# Human vault + access (IRONCLAD)

Docs never store secret **values**. This file tells a cold-start agent **what a human must supply** and where it usually lives.

## Repo access

| Repo | Visibility | Implication |
|------|------------|-------------|
| `mimran-khan/site-staging` | **Private** | `gh auth login` must be an account with collaborator access; anonymous clone fails |
| `mimran-khan/mimran-khan.github.io` | Public | Clone works without auth; pushes need write access |

## Secrets inventory (names only)

| Item | Lives in | Used for |
|------|----------|----------|
| `PUBLIC_REPO_PAT` | GitHub Actions secrets on staging | Force-push release-clean to public |
| `LINKEDIN_ACCESS_TOKEN` | GitHub Actions secrets on staging | ugcPosts bearer |
| `LINKEDIN_PERSON_URN` | GitHub Actions secrets on staging | ugcPosts author |
| `LINKEDIN_CLIENT_ID` | GitHub Actions secrets on staging | Token refresh |
| `LINKEDIN_CLIENT_SECRET` | GitHub Actions secrets on staging | Token refresh |
| Fine-grained PAT (staging Contents R/W) | Owner password manager / cron-job.org credential store | `repository_dispatch` from cron-job.org |
| cron-job.org account + API key + **job id** | Owner password manager / cron-job.org UI | Maintain Mon/Wed/Sat 05:30 UTC trigger |

Inspect names only:

```bash
gh secret list -R mimran-khan/site-staging
```

## cron-job.org job (human retrieval steps)

1. Log into cron-job.org with the owner account (credentials in password manager - not in git).
2. Find the job scheduled for 05:30 UTC Mon/Wed/Sat or titled for site-staging scheduled-release.
3. Confirm URL hits GitHub API dispatches for `mimran-khan/site-staging`.
4. Confirm body includes `event_type` = `scheduled-release`.
5. Confirm Authorization uses the fine-grained PAT with Contents read/write on staging.
6. Record job id in the password manager vault entry for this site (optional but recommended).

Agents must **ask the human** for vault retrieval; never invent tokens.

## Manual dispatch without cron (agent can do if gh auth works)

```bash
gh api repos/mimran-khan/site-staging/dispatches -f event_type=scheduled-release
```

Prefer `gh api` with logged-in `gh`. If using curl, pass the PAT via env var and never commit it.

## package-lock policy

- Commit `package-lock.json` changes when dependencies change.
- Prefer `npm ci` in CI and local verification (not bare `npm install`) so lockfile stays authoritative.
