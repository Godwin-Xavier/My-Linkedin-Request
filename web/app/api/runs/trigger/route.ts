import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { dispatchWorkflow, isGithubConfigured } from "@/lib/github";

export async function POST() {
  if (!(await isAuthed())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!isGithubConfigured()) {
    return NextResponse.json(
      { ok: false, error: "GITHUB_TOKEN is not configured" },
      { status: 503 }
    );
  }
  try {
    await dispatchWorkflow("dashboard");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "dispatch failed" },
      { status: 502 }
    );
  }
}
