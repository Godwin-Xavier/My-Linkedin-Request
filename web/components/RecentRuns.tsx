import { ArrowUpRight, Calendar, Send, Zap } from "lucide-react";
import type { RunRecord } from "@/lib/types";
import { Card, CardEyebrow, CardHeader, CardHeading } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { absolute, duration, relative } from "@/lib/format";

function statusTone(s: RunRecord["status"]): "success" | "warn" | "danger" | "neutral" | "accent" {
  switch (s) {
    case "success":
      return "success";
    case "partial":
      return "warn";
    case "failed":
      return "danger";
    case "running":
    case "queued":
      return "accent";
    default:
      return "neutral";
  }
}

function trigIcon(t: RunRecord["triggeredBy"]) {
  if (t === "schedule") return <Calendar className="h-3 w-3" />;
  if (t === "telegram") return <Send className="h-3 w-3" />;
  return <Zap className="h-3 w-3" />;
}

export function RecentRuns({ runs }: { runs: RunRecord[] }) {
  return (
    <Card className="animate-fade-up">
      <CardHeader>
        <div className="space-y-1">
          <CardEyebrow>Activity</CardEyebrow>
          <CardHeading>Recent runs</CardHeading>
        </div>
        <span className="text-xs text-ink-subtle font-mono">last {runs.length}</span>
      </CardHeader>

      {runs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-bg-base/40 px-4 py-10 text-center">
          <p className="text-sm text-ink-muted">No runs yet</p>
          <p className="mt-1 text-xs text-ink-subtle">
            They'll appear here once the daily cron fires or you click <em>Run now</em>.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-line-subtle">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg-base/50 text-[11px] uppercase tracking-[0.12em] text-ink-subtle">
                <th className="text-left font-medium px-4 py-2.5">Started</th>
                <th className="text-left font-medium px-4 py-2.5">Status</th>
                <th className="text-left font-medium px-4 py-2.5">Sent</th>
                <th className="text-left font-medium px-4 py-2.5">Duration</th>
                <th className="text-left font-medium px-4 py-2.5">Trigger</th>
                <th className="text-right font-medium px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr
                  key={r.id}
                  className="border-t border-line-subtle hover:bg-bg-raised/40 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="text-ink-strong">{relative(r.startedAt)}</div>
                    <div className="text-[11px] text-ink-subtle font-mono">
                      {absolute(r.startedAt)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={statusTone(r.status)} dot={r.status === "running" || r.status === "queued"}>
                      {r.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-mono text-ink-strong">
                    {r.invitesSent}
                    <span className="text-ink-subtle"> / {r.invitesAttempted || r.invitesSent}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-ink-muted">
                    {duration(r.durationSeconds)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-ink-muted text-xs">
                      {trigIcon(r.triggeredBy)}
                      {r.triggeredBy}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {r.htmlUrl ? (
                      <a
                        href={r.htmlUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center text-ink-muted hover:text-accent-300 transition-colors"
                        aria-label="Open run on GitHub"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
