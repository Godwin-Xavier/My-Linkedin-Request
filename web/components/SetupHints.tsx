import { AlertTriangle, ExternalLink } from "lucide-react";

type Hint = { key: string; title: string; body: string; href?: string };

export function SetupHints({ missing }: { missing: Hint[] }) {
  if (!missing.length) return null;
  return (
    <section className="surface border-warn/30 bg-warn/5 p-5 animate-fade-up">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-4 w-4 text-warn mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-ink-strong">Setup incomplete</h3>
          <p className="mt-1 text-xs text-ink-muted">
            The dashboard is running, but some integrations need config before they'll work.
          </p>
          <ul className="mt-3 space-y-2">
            {missing.map((m) => (
              <li key={m.key} className="text-xs">
                <span className="font-mono text-warn">{m.key}</span>
                <span className="text-ink-muted"> — {m.body}</span>
                {m.href ? (
                  <a
                    href={m.href}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-1 inline-flex items-center gap-0.5 text-accent-300 hover:text-accent-200"
                  >
                    docs <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
