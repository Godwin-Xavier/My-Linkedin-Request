# Dashboard Deployment Checklist

What you need to do once after pulling this branch. Most steps need a browser
or your accounts — the rest is automated by `gh`.

## 1. Push code (already done by Claude)

The `claude/strange-antonelli-faedb5` branch contains:
- Phase 1: schedule moved to 08:30 IST, locations swap Australia → India
- Phases 2-4: full `web/` Next.js dashboard, KV-aware Python (`src/kv_client.py`,
  `config.py` override, `main.py` summary push), workflow YAML wired for Upstash

Open a PR or merge to `main` once you're happy.

## 2. Provision the cloud bits (~10 min)

| Service | What to do | Outputs you'll need |
|---|---|---|
| [Upstash](https://console.upstash.com/redis) | Create a Redis database (free tier, region close to `bom1`) | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` |
| [Vercel](https://vercel.com/new) | Import `Godwin-Xavier/My-Linkedin-Request`, set **Root Directory** to `web` | The deployed URL, e.g. `https://my-linkedin-request.vercel.app` |
| [GitHub fine-grained PAT](https://github.com/settings/personal-access-tokens/new) | Repo: `Godwin-Xavier/My-Linkedin-Request`. Permissions: Actions R/W, Contents R, Metadata R | `GITHUB_TOKEN` (starts `github_pat_…`) |

## 3. Set Vercel env vars

In the Vercel dashboard → Project → Settings → Environment Variables, paste:

```
DASHBOARD_PASSWORD=<your choice — long random string>
SESSION_SECRET=<32+ char random hex; e.g. python -c "import secrets;print(secrets.token_hex(32))">
UPSTASH_REDIS_REST_URL=<from step 2>
UPSTASH_REDIS_REST_TOKEN=<from step 2>
GITHUB_OWNER=Godwin-Xavier
GITHUB_REPO=My-Linkedin-Request
GITHUB_WORKFLOW_FILE=linkedin-automation.yml
GITHUB_DEFAULT_REF=main
GITHUB_TOKEN=<from step 2>
TELEGRAM_BOT_TOKEN=<your bot token>
TELEGRAM_CHAT_ID=<your numeric chat ID>
TELEGRAM_WEBHOOK_SECRET=<long random string — Vercel only learns of it via env, Telegram echoes it as a header>
NEXT_PUBLIC_APP_URL=<your vercel domain>
```

Re-deploy once after saving.

## 4. Add Upstash secrets to the GitHub repo

Claude will set `TELEGRAM_BOT_TOKEN` automatically. The Upstash creds need to
be added by you (Claude doesn't know the values yet):

```bash
gh secret set UPSTASH_REDIS_REST_URL    --repo Godwin-Xavier/My-Linkedin-Request
gh secret set UPSTASH_REDIS_REST_TOKEN  --repo Godwin-Xavier/My-Linkedin-Request
```

You'll also want to copy the existing automation secrets (`LINKEDIN_LI_AT`,
`TELEGRAM_CHAT_ID`, `GEMINI_API_KEY`) to the new repo if you haven't already:

```bash
gh secret set LINKEDIN_LI_AT     --repo Godwin-Xavier/My-Linkedin-Request
gh secret set TELEGRAM_CHAT_ID   --repo Godwin-Xavier/My-Linkedin-Request
gh secret set GEMINI_API_KEY     --repo Godwin-Xavier/My-Linkedin-Request   # optional
```

## 5. Register the Telegram webhook (one curl)

After Vercel deploy completes:

```bash
# Sign in to the dashboard once in a browser, then copy the lo_session cookie value.
curl -X POST https://<your-vercel-domain>/api/telegram/set-webhook \
     -H "Cookie: lo_session=<paste here>"
```

You should get back a `{ "ok": true, "data": { "telegram": { "ok": true, ... } } }`.
Test it: send `/status` to your bot — it should reply with the current health.

## 6. First run

- Open the dashboard, sign in.
- Hit **Run now**. Watch the recent-runs table (refresh after 30 seconds).
- Or send `/run` to the Telegram bot — equivalent.

## What was built (file inventory)

**Python automation (existing repo, modified):**
- [config.py](config.py) — reads cookie from Upstash if env vars present
- [main.py](main.py) — writes structured run summary to Upstash on completion
- [src/kv_client.py](src/kv_client.py) — stdlib-only Upstash REST client
- [.github/workflows/linkedin-automation.yml](.github/workflows/linkedin-automation.yml) — passes Upstash creds + `triggered_by` input

**Vercel dashboard (`web/`, new):**
- App: `app/page.tsx`, `app/login/page.tsx`, `app/layout.tsx`
- API: `app/api/auth`, `app/api/runs/{,trigger}`, `app/api/cookie`, `app/api/telegram/{webhook,set-webhook}`
- Components: `StatusHero`, `RecentRuns`, `CookiePanel`, `ConfigPanel`, `AppHeader`, `SetupHints`, `ManualTriggerButton`
- UI primitives: `Button`, `Card`, `Badge`, `Dialog`, `Input`, `Toast`
- Lib: `kv.ts` (Upstash), `github.ts` (Octokit), `telegram.ts`, `auth.ts` (HMAC sessions), `format.ts`, `types.ts`
- Middleware: cookie-based session gate, with allowlist for `/login` + Telegram webhook
