import { Globe2, Clock, Target } from "lucide-react";
import type { DashboardStats } from "@/lib/types";
import { Card, CardEyebrow, CardHeader, CardHeading } from "./ui/Card";
import { Badge } from "./ui/Badge";

export function ConfigPanel({ stats }: { stats: DashboardStats }) {
  return (
    <Card className="animate-fade-up">
      <CardHeader>
        <div className="space-y-1">
          <CardEyebrow>Configuration</CardEyebrow>
          <CardHeading>Outreach plan</CardHeading>
        </div>
      </CardHeader>

      <div className="space-y-4">
        <Row icon={<Clock className="h-3.5 w-3.5" />} label="Scheduled at">
          <span className="font-mono text-ink-strong">{stats.scheduleTimeIst} IST daily</span>
        </Row>
        <Row icon={<Target className="h-3.5 w-3.5" />} label="Daily limit">
          <span className="font-mono text-ink-strong">{stats.dailyLimit} requests</span>
        </Row>
        <Row icon={<Globe2 className="h-3.5 w-3.5" />} label="Target locations">
          <div className="flex flex-wrap gap-1.5">
            {stats.priorityLocations.map((l) => (
              <Badge key={l} tone="neutral">
                {l}
              </Badge>
            ))}
          </div>
        </Row>
      </div>

      <p className="mt-5 text-[11px] text-ink-subtle leading-relaxed">
        Stored in environment + Upstash. To edit, push a config change to the repo
        and the next workflow run picks it up automatically.
      </p>
    </Card>
  );
}

function Row({
  icon,
  label,
  children
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-center gap-2 text-ink-muted text-xs">
        <span className="text-ink-subtle">{icon}</span>
        {label}
      </div>
      <div className="text-sm text-right">{children}</div>
    </div>
  );
}
