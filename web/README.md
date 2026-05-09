# LinkedIn Outreach — Control Center (Vercel)

Next.js 14 dashboard that sits on top of the Python automation in this repo.
The actual scraping continues to run on **GitHub Actions** (08:30 IST cron) —
this app gives you a polished surface for monitoring and one-click control:

- Live status hero (today's invites / daily limit, cookie age, next-run countdown)
- Recent runs table (status, sent count, duration, GitHub-Actions link)
- "Run now" button → GitHub `workflow_dispatch`
- Cookie refresh dialog → writes the new `li_at` to Upstash KV
- Telegram bot webhook (`/api/telegram/webhook`) for `/status`, `/run`, `/cookie`

## Architecture

```
┌──────────────────┐                     ┌──────────────────────┐
│ Browser / Telegram│ ──────────────────▶ │  Vercel (this app)   │
└──────────────────┘                     └──────┬───────────────┘
                                                │
                              read/write cookie │ POST workflow_dispatch
                                                ▼                ▼
                                       ┌──────────────────┐  ┌────────────────┐
                                       │ Upstash Redis    │  │ GitHub Actions │
                                       │ (cookie + runs)  │  │ Python scraper │
                                       └──────────────────┘  └────────────────┘
                                                ▲                │
                                                └─── push run ───┘
```

The Python `config.py` reads the cookie from Upstash on startup (fallback to
`LINKEDIN_LI_AT` GitHub Secret), and `main.py` writes a run summary back to
Upstash at the end of every run.

## One-time setup

1. **Create the Vercel project** pointing at this repo with `web/` as the root directory.
2. **Provision Upstash Redis** (free tier) — copy `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`.
3. **Create a GitHub fine-grained PAT** scoped to `Godwin-Xavier/My-Linkedin-Request`:
   - `Actions: Read & Write`, `Contents: Read`, `Metadata: Read`
4. **Set Vercel env vars** — copy `web/.env.example` and fill in:
   - `DASHBOARD_PASSWORD` (your choice)
   - `SESSION_SECRET` (32+ random hex bytes)
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
   - `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`
   - `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_APP_URL=https://<your-vercel-domain>`
5. **Add the same Upstash secrets to GitHub Actions** (the cron also needs them):
   - On the repo: Settings → Secrets → `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
6. **Register the Telegram webhook** — once deployed, sign in to the dashboard
   and `POST /api/telegram/set-webhook` (a curl command works too):
   ```bash
   curl -X POST https://<your-vercel-domain>/api/telegram/set-webhook \
        -H "Cookie: lo_session=<copy from browser after login>"
   ```

## Local development

```bash
cd web
cp .env.example .env.local
# Fill in env vars (you can leave UPSTASH/GITHUB blank — the dashboard renders with empty data)
npm install
npm run dev
```

Visit http://localhost:3000.

## File map

```
web/
├── app/                  Next.js app router pages + API routes
│   ├── page.tsx          Main dashboard
│   ├── login/            Password gate
│   └── api/              auth, runs, cookie, telegram routes
├── components/           UI composition (StatusHero, RecentRuns, CookiePanel, …)
│   └── ui/               Tiny in-house primitives (Button, Card, Dialog, Toast, Badge, Input)
├── lib/                  kv (Upstash), github (Octokit), telegram, auth, types, format
└── middleware.ts         Cookie-based session gate for everything except /login + webhook
```

## Security model

- The dashboard is gated behind a single `DASHBOARD_PASSWORD` (HMAC-signed
  session cookie, 7-day TTL).
- The Telegram webhook validates the `X-Telegram-Bot-Api-Secret-Token` header
  against `TELEGRAM_WEBHOOK_SECRET` and ignores messages from any chat that
  isn't `TELEGRAM_CHAT_ID`.
- The LinkedIn cookie itself is **never** exposed to the client — the dashboard
  shows length + age, and updates are write-only.
- All API routes apart from `/api/auth` and `/api/telegram/webhook` require the
  session cookie.
