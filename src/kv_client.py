"""Upstash Redis REST client (stdlib-only).

Used by the outreach run to:
  * read the live LinkedIn cookie at startup (overrides the GitHub-Secret value)
  * write a structured run summary at the end (so the dashboard sees today's count)
  * read the most recent run record (rare; for diagnostics)

This is intentionally tiny — just enough for our 5 keys. Failures are logged
and swallowed; the automation must never crash because Upstash blipped.
"""
from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.request
from typing import Any, Optional

# Mirrors web/lib/types.ts -> KV_KEYS
_KEY_COOKIE = "linkedin:cookie"
_KEY_COOKIE_META = "linkedin:cookie:meta"
_KEY_RUNS_LIST = "runs:recent"
_RUNS_LIMIT = 30


def _env() -> tuple[str, str] | None:
    url = os.getenv("UPSTASH_REDIS_REST_URL", "").strip()
    token = os.getenv("UPSTASH_REDIS_REST_TOKEN", "").strip()
    if not url or not token:
        return None
    return url.rstrip("/"), token


def is_configured() -> bool:
    return _env() is not None


def _request(path: str, body: Optional[Any] = None, timeout: float = 8.0) -> Any:
    """POST to the Upstash REST API. `path` is a `/COMMAND/arg/arg/...` string OR
    we POST a JSON command array to the root. Upstash supports both styles; we use
    JSON-array POST for simplicity since values can contain slashes."""
    env = _env()
    if env is None:
        raise RuntimeError("Upstash env vars not set")
    url, token = env
    full = f"{url}{path}" if path.startswith("/") else url
    req = urllib.request.Request(
        full,
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "User-Agent": "linkedin-outreach/1.0",
        },
    )
    data: Optional[bytes] = None
    if body is not None:
        data = json.dumps(body).encode("utf-8")
    with urllib.request.urlopen(req, data=data, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8")
    return json.loads(raw)


def _command(*args: Any) -> Any:
    """POST a Redis command array to Upstash, e.g. _command("GET", "key")."""
    return _request("", body=list(args))


# -----------------------------------------------------------------------------
# Public helpers
# -----------------------------------------------------------------------------

def get_cookie() -> Optional[str]:
    """Return the stored li_at value or None."""
    if not is_configured():
        return None
    try:
        result = _command("GET", _KEY_COOKIE)
        value = result.get("result") if isinstance(result, dict) else None
        if isinstance(value, str) and value.strip():
            return value.strip()
    except (urllib.error.URLError, urllib.error.HTTPError, OSError, ValueError) as exc:
        print(f"[kv] get_cookie failed: {exc}")
    return None


def push_run(record: dict) -> None:
    """Push a run record onto the head of the recent-runs list, trimming to 30."""
    if not is_configured():
        return
    try:
        _command("LPUSH", _KEY_RUNS_LIST, json.dumps(record))
        _command("LTRIM", _KEY_RUNS_LIST, 0, _RUNS_LIMIT - 1)
    except (urllib.error.URLError, urllib.error.HTTPError, OSError, ValueError) as exc:
        print(f"[kv] push_run failed: {exc}")


def make_run_record(
    *,
    workflow_run_id: Optional[int],
    status: str,
    started_at: float,
    finished_at: float,
    invites_sent: int,
    invites_attempted: int,
    triggered_by: str,
    error_summary: Optional[str] = None,
    html_url: Optional[str] = None,
) -> dict:
    """Build a JSON-serialisable run record matching `RunRecord` in web/lib/types.ts."""
    duration_seconds = max(0, int(finished_at - started_at))
    record_id = str(workflow_run_id) if workflow_run_id else f"local-{int(started_at)}"
    return {
        "id": record_id,
        "workflowRunId": workflow_run_id,
        "status": status,
        "startedAt": _iso(started_at),
        "finishedAt": _iso(finished_at),
        "durationSeconds": duration_seconds,
        "invitesSent": invites_sent,
        "invitesAttempted": invites_attempted,
        "errorSummary": error_summary,
        "htmlUrl": html_url,
        "triggeredBy": triggered_by,
    }


def _iso(epoch_seconds: float) -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(epoch_seconds))
