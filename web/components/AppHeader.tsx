"use client";
import { Activity, LogOut } from "lucide-react";
import { Button } from "./ui/Button";

export function AppHeader() {
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }
  return (
    <header className="border-b border-line-subtle/60 backdrop-blur supports-[backdrop-filter]:bg-bg-base/60 sticky top-0 z-30">
      <div className="container flex h-14 items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-accent-400 to-accent-700 shadow-glow">
            <Activity className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-ink-strong tracking-tight">
              LinkedIn Outreach
            </span>
            <span className="text-xs text-ink-subtle font-mono">control center</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://github.com/Godwin-Xavier/My-Linkedin-Request/actions/workflows/linkedin-automation.yml"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-ink-muted hover:text-ink ring-focus rounded-md px-2 py-1"
          >
            Workflow logs ↗
          </a>
          <Button variant="ghost" size="sm" onClick={logout} aria-label="Sign out">
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
