export type RunStatus = "queued" | "running" | "success" | "partial" | "failed";

export type RunRecord = {
  id: string;
  workflowRunId?: number;
  status: RunStatus;
  startedAt: string;
  finishedAt?: string;
  durationSeconds?: number;
  invitesSent: number;
  invitesAttempted: number;
  errorSummary?: string;
  htmlUrl?: string;
  triggeredBy: "schedule" | "dashboard" | "telegram";
};

export type CookieMeta = {
  hasCookie: boolean;
  length: number;
  updatedAt?: string;
  updatedBy?: "telegram" | "dashboard" | "secret";
  ageHours?: number;
};

export type DashboardStats = {
  invitesToday: number;
  invitesThisWeek: number;
  invitesAllTime: number;
  successRate7d: number;
  scheduleTimeIst: string;
  dailyLimit: number;
  priorityLocations: string[];
  nextRun?: { iso: string; secondsUntil: number };
  lastRun?: RunRecord;
  cookie: CookieMeta;
};

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export const KV_KEYS = {
  cookie: "linkedin:cookie",
  cookieMeta: "linkedin:cookie:meta",
  runsList: "runs:recent",
  configDailyLimit: "config:daily_limit",
  configPriorityLocations: "config:priority_locations",
  configScheduleTime: "config:schedule_time",
  awaitingCookie: (chatId: string | number) => `state:awaiting_cookie:${chatId}`
} as const;
