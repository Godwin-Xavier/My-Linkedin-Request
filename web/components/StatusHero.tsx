"use client";
import { useEffect, useState } from "react";
import type { DashboardStats } from "@/lib/types";
import { Badge } from "./ui/Badge";
import { countdown } from "@/lib/format";
import { ManualTriggerButton } from "./ManualTriggerButton";

type HeroStatus = { tone: "success" | "warn" | "danger" | "neutral"; label: string };

function deriveStatus(stats: DashboardStats): HeroStatus {
  if (!stats.cookie.hasCookie) return { tone: "danger", label: "Cookie missing" };
  if ((stats.cookie.ageHours ?? 0) > 14 * 24) return { tone: "warn", label: "Cookie aging" };
  if (stats.lastRun?.status === "failed") return { tone: "danger", label: "Last run failed" };
  if (stats.lastRun?.status === "partial") return { tone: "warn", label: "Last run partial" };
  return { tone: "success", label: "Healthy" };
}

export function StatusHero({ stats }: { stats: DashboardStats }) {
  const status = deriveStatus(stats);
  const todayProgress = stats.dailyLimit > 0 ? Math.min(1, stats.invitesToday / stats.dailyLimit) : 0;

  const [secondsLeft, setSecondsLeft] = useState(stats.nextRun?.secondsUntil ?? 0);
  useEffect(() => {
    setSecondsLeft(stats.nextRun?.secondsUntil ?? 0);
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [stats.nextRun?.secondsUntil]);

  return (
    <section className="surface relative overflow-hidden p-6 sm:p-8 animate-fade-up">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-radial-fade opacity-70"
      />
      <div className="relative grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={status.tone === "success" ? "success" : status.tone === "warn" ? "warn" : status.tone === "danger" ? "danger" : "neutral"} dot>
              {status.label}
            </Badge>
            <Badge tone="neutral">
              {stats.priorityLocations.join(" · ")}
            </Badge>
            <Badge tone="accent">
              Daily at {stats.scheduleTimeIst} IST
            </Badge>
          </div>
          <h1 className="mt-5 text-3xl sm:text-4xl font-semibold tracking-tight text-ink-strong">
            {stats.invitesToday}
            <span className="text-ink-subtle text-2xl sm:text-3xl"> / {stats.dailyLimit}</span>
            <span className="ml-3 text-ink-muted text-base font-normal align-middle">
              connection requests today
            </span>
          </h1>

          <div className="mt-5 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-bg-raised">
            <div
              className="h-full bg-gradient-to-r from-accent-500 to-accent-300 transition-[width] duration-700"
              style={{ width: `${Math.round(todayProgress * 100)}%` }}
            />
          </div>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 text-sm">
            <Stat label="This week" value={String(stats.invitesThisWeek)} />
            <Stat label="All time" value={String(stats.invitesAllTime)} />
            <Stat
              label="Success rate (7d)"
              value={`${Math.round(stats.successRate7d * 100)}%`}
            />
            <Stat
              label="Cookie age"
              value={
                stats.cookie.hasCookie
                  ? `${stats.cookie.ageHours ?? "—"}h`
                  : "missing"
              }
            />
          </div>
        </div>

        <div className="md:justify-self-end w-full md:w-auto">
          <div className="surface-raised p-5 md:min-w-[260px]">
            <div className="text-[11px] uppercase tracking-[0.12em] text-ink-subtle">
              Next scheduled run
            </div>
            <div className="mt-2 font-mono text-2xl text-ink-strong">
              in {countdown(secondsLeft)}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <ManualTriggerButton />
              <p className="text-[11px] text-ink-subtle leading-relaxed">
                Triggers <code className="font-mono">workflow_dispatch</code> on GitHub Actions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-[0.12em] text-ink-subtle">{label}</div>
      <div className="mt-1 font-mono text-ink-strong text-base">{value}</div>
    </div>
  );
}
