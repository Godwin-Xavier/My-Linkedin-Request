import { AppHeader } from "@/components/AppHeader";
import { StatusHero } from "@/components/StatusHero";
import { CookiePanel } from "@/components/CookiePanel";
import { ConfigPanel } from "@/components/ConfigPanel";
import { RecentRuns } from "@/components/RecentRuns";
import { SetupHints } from "@/components/SetupHints";
import { ToastProvider } from "@/components/ui/Toast";
import { isKvConfigured, getCookieMeta, listRuns } from "@/lib/kv";
import { isGithubConfigured, listWorkflowRuns, mergeRuns } from "@/lib/github";
import { nextScheduledRunIso } from "@/lib/format";
import type { DashboardStats, RunRecord, CookieMeta } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function loadData(): Promise<{
  stats: DashboardStats;
  runs: RunRecord[];
  missing: { key: string; title: string; body: string; href?: string }[];
}> {
  const missing: { key: string; title: string; body: string; href?: string }[] = [];
  if (!isKvConfigured())
    missing.push({
      key: "UPSTASH_REDIS_REST_URL/_TOKEN",
      title: "Upstash",
      body: "Cookie store + run-history will be unavailable until the Upstash Redis env vars are set.",
      href: "https://console.upstash.com/redis"
    });
  if (!isGithubConfigured())
    missing.push({
      key: "GITHUB_TOKEN",
      title: "GitHub PAT",
      body: "Manual run trigger and run-history fetching need a fine-grained PAT with Actions:write.",
      href: "https://github.com/settings/personal-access-tokens/new"
    });
  if (!process.env.TELEGRAM_BOT_TOKEN)
    missing.push({
      key: "TELEGRAM_BOT_TOKEN",
      title: "Telegram bot",
      body: "Telegram webhook commands won't work without the bot token."
    });

  const cookie: CookieMeta = isKvConfigured()
    ? await getCookieMeta().catch(() => ({ hasCookie: false, length: 0 }))
    : { hasCookie: false, length: 0 };

  const ghRuns: RunRecord[] = isGithubConfigured()
    ? await listWorkflowRuns(15).catch(() => [])
    : [];
  const kvRuns: RunRecord[] = isKvConfigured() ? await listRuns(15).catch(() => []) : [];
  const runs = mergeRuns(ghRuns, kvRuns).slice(0, 12);

  const scheduleTimeIst = process.env.SCHEDULE_TIME_IST ?? "08:30";
  const dailyLimit = Number(process.env.DAILY_INVITE_LIMIT ?? 14);
  const priorityLocations = (
    process.env.PRIORITY_LOCATIONS ?? "United States,Canada,India"
  )
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const today = new Date();
  const startOfToday = new Date(today);
  startOfToday.setUTCHours(0, 0, 0, 0);
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 3600 * 1000);

  const invitesToday = runs
    .filter((r) => new Date(r.startedAt) >= startOfToday)
    .reduce((sum, r) => sum + (r.invitesSent || 0), 0);
  const invitesThisWeek = runs
    .filter((r) => new Date(r.startedAt) >= sevenDaysAgo)
    .reduce((sum, r) => sum + (r.invitesSent || 0), 0);
  const invitesAllTime = runs.reduce((sum, r) => sum + (r.invitesSent || 0), 0);

  const sevenDay = runs.filter((r) => new Date(r.startedAt) >= sevenDaysAgo);
  const successes = sevenDay.filter((r) => r.status === "success").length;
  const successRate7d = sevenDay.length === 0 ? 1 : successes / sevenDay.length;

  const nextIso = nextScheduledRunIso(scheduleTimeIst);
  const secondsUntil = Math.max(0, Math.round((new Date(nextIso).getTime() - Date.now()) / 1000));

  const stats: DashboardStats = {
    invitesToday,
    invitesThisWeek,
    invitesAllTime,
    successRate7d,
    scheduleTimeIst,
    dailyLimit,
    priorityLocations,
    nextRun: { iso: nextIso, secondsUntil },
    lastRun: runs[0],
    cookie
  };

  return { stats, runs, missing };
}

export default async function Page() {
  const { stats, runs, missing } = await loadData();

  return (
    <ToastProvider>
      <AppHeader />
      <main className="container py-8 space-y-6">
        {missing.length > 0 ? <SetupHints missing={missing} /> : null}

        <StatusHero stats={stats} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <RecentRuns runs={runs} />
          </div>
          <aside className="space-y-6">
            <CookiePanel initial={stats.cookie} />
            <ConfigPanel stats={stats} />
          </aside>
        </div>

        <footer className="pt-6 pb-2 text-center">
          <p className="text-[11px] text-ink-subtle">
            Engine runs on GitHub Actions · State in Upstash · Notifications via Telegram
          </p>
        </footer>
      </main>
    </ToastProvider>
  );
}
