import { Octokit } from "@octokit/rest";
import type { RunRecord, RunStatus } from "./types";

let _octo: Octokit | null = null;

function octo(): Octokit {
  if (_octo) return _octo;
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set");
  _octo = new Octokit({ auth: token });
  return _octo;
}

function repoCoords() {
  const owner = process.env.GITHUB_OWNER ?? "Godwin-Xavier";
  const repo = process.env.GITHUB_REPO ?? "My-Linkedin-Request";
  const workflow_id = process.env.GITHUB_WORKFLOW_FILE ?? "linkedin-automation.yml";
  const ref = process.env.GITHUB_DEFAULT_REF ?? "main";
  return { owner, repo, workflow_id, ref };
}

export function isGithubConfigured(): boolean {
  return Boolean(process.env.GITHUB_TOKEN);
}

export async function dispatchWorkflow(triggeredBy: "dashboard" | "telegram"): Promise<void> {
  const { owner, repo, workflow_id, ref } = repoCoords();
  await octo().actions.createWorkflowDispatch({
    owner,
    repo,
    workflow_id,
    ref,
    inputs: { triggered_by: triggeredBy }
  });
}

function mapConclusionToStatus(conclusion: string | null, status: string | null): RunStatus {
  if (status === "queued" || status === "waiting" || status === "pending") return "queued";
  if (status === "in_progress") return "running";
  if (conclusion === "success") return "success";
  if (conclusion === "failure" || conclusion === "timed_out") return "failed";
  if (conclusion === "cancelled" || conclusion === "skipped") return "partial";
  return "running";
}

export async function listWorkflowRuns(limit = 10): Promise<RunRecord[]> {
  const { owner, repo, workflow_id } = repoCoords();
  const res = await octo().actions.listWorkflowRuns({
    owner,
    repo,
    workflow_id,
    per_page: limit
  });
  return res.data.workflow_runs.map((r) => {
    const startedIso = r.run_started_at ?? r.created_at;
    const finishedIso = r.updated_at;
    const durationSeconds =
      r.status === "completed" && startedIso && finishedIso
        ? Math.max(0, Math.round((new Date(finishedIso).getTime() - new Date(startedIso).getTime()) / 1000))
        : undefined;
    return {
      id: String(r.id),
      workflowRunId: r.id,
      status: mapConclusionToStatus(r.conclusion, r.status),
      startedAt: startedIso,
      finishedAt: r.status === "completed" ? finishedIso : undefined,
      durationSeconds,
      invitesSent: 0,
      invitesAttempted: 0,
      htmlUrl: r.html_url,
      triggeredBy: r.event === "schedule" ? "schedule" : r.event === "workflow_dispatch" ? "dashboard" : "schedule"
    } satisfies RunRecord;
  });
}

/**
 * Merge GitHub-known runs with KV-known invite counts. KV is the source of truth
 * for invite numbers (the Python writes them at end of run); GitHub gives us the
 * timeline + status for runs we may not have written to KV yet (e.g. early failures).
 */
export function mergeRuns(fromGithub: RunRecord[], fromKv: RunRecord[]): RunRecord[] {
  const byKey = new Map<string, RunRecord>();
  for (const r of fromGithub) {
    byKey.set(r.workflowRunId ? String(r.workflowRunId) : r.id, r);
  }
  for (const r of fromKv) {
    const k = r.workflowRunId ? String(r.workflowRunId) : r.id;
    const existing = byKey.get(k);
    byKey.set(k, existing ? { ...existing, ...r, htmlUrl: existing.htmlUrl ?? r.htmlUrl } : r);
  }
  return Array.from(byKey.values()).sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );
}
