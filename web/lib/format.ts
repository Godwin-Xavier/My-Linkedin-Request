import { formatDistanceToNowStrict, format } from "date-fns";

export function relative(iso?: string): string {
  if (!iso) return "—";
  try {
    return formatDistanceToNowStrict(new Date(iso), { addSuffix: true });
  } catch {
    return "—";
  }
}

export function absolute(iso?: string): string {
  if (!iso) return "—";
  try {
    return format(new Date(iso), "MMM d, HH:mm 'IST'");
  } catch {
    return "—";
  }
}

export function duration(seconds?: number): string {
  if (!seconds || seconds < 0) return "—";
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

export function countdown(secondsUntil?: number): string {
  if (secondsUntil === undefined || secondsUntil <= 0) return "now";
  const h = Math.floor(secondsUntil / 3600);
  const m = Math.floor((secondsUntil % 3600) / 60);
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export function nextScheduledRunIso(scheduleTimeIst: string, now: Date = new Date()): string {
  // scheduleTimeIst is "HH:MM" in Asia/Kolkata (UTC+5:30, no DST)
  const [hh, mm] = scheduleTimeIst.split(":").map(Number);
  const utcHour = hh - 5;
  const utcMinute = mm - 30;
  const target = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), utcHour, utcMinute, 0, 0)
  );
  // Normalize the rollover from subtracting 30 minutes
  if (target.getTime() <= now.getTime()) {
    target.setUTCDate(target.getUTCDate() + 1);
  }
  return target.toISOString();
}
