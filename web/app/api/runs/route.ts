import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { isKvConfigured, listRuns } from "@/lib/kv";
import { isGithubConfigured, listWorkflowRuns, mergeRuns } from "@/lib/github";

export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const [gh, kv] = await Promise.all([
    isGithubConfigured() ? listWorkflowRuns(15).catch(() => []) : Promise.resolve([]),
    isKvConfigured() ? listRuns(15).catch(() => []) : Promise.resolve([])
  ]);
  return NextResponse.json({ ok: true, data: mergeRuns(gh, kv).slice(0, 12) });
}
