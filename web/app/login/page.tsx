"use client";
import { Suspense, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password })
    });
    if (res.ok) {
      startTransition(() => router.replace(next));
    } else {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Wrong password");
    }
  }

  return (
    <form onSubmit={submit} className="surface p-6 space-y-3">
      <label className="text-xs text-ink-muted block">Dashboard password</label>
      <Input
        type="password"
        value={password}
        autoFocus
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        autoComplete="current-password"
      />
      {error ? <p className="text-xs text-danger">{error}</p> : null}
      <Button type="submit" loading={pending} className="w-full">
        Sign in <ArrowRight className="h-3.5 w-3.5" />
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen grid place-items-center px-6">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-400 to-accent-700 shadow-glow">
            <Lock className="h-4 w-4 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-ink-strong">
            LinkedIn Outreach Control Center
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Enter the dashboard password to continue.
          </p>
        </div>
        <Suspense
          fallback={
            <div className="surface p-6 text-sm text-ink-muted">Loading…</div>
          }
        >
          <LoginForm />
        </Suspense>
        <p className="mt-6 text-center text-[11px] text-ink-subtle">
          Set <code className="font-mono">DASHBOARD_PASSWORD</code> in Vercel env vars.
        </p>
      </div>
    </main>
  );
}
