"use client";
import { useState } from "react";
import { KeyRound, RefreshCw, ShieldCheck, ShieldAlert } from "lucide-react";
import type { CookieMeta } from "@/lib/types";
import { Card, CardEyebrow, CardHeader, CardHeading } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { Dialog } from "./ui/Dialog";
import { Textarea } from "./ui/Input";
import { useToast } from "./ui/Toast";
import { relative } from "@/lib/format";

function tone(meta: CookieMeta): "success" | "warn" | "danger" {
  if (!meta.hasCookie) return "danger";
  if ((meta.ageHours ?? 0) > 14 * 24) return "warn";
  return "success";
}

export function CookiePanel({ initial }: { initial: CookieMeta }) {
  const [meta, setMeta] = useState(initial);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const t = tone(meta);

  async function save() {
    if (value.trim().length < 50) {
      toast.push({
        tone: "error",
        title: "That doesn't look like an li_at value",
        body: "Expected 100–300 characters of base64-ish text. Paste only the cookie value."
      });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/cookie", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ value: value.trim() })
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toast.push({ tone: "error", title: "Save failed", body: json.error ?? `HTTP ${res.status}` });
      } else {
        setMeta(json.data);
        setValue("");
        setOpen(false);
        toast.push({
          tone: "success",
          title: "Cookie updated",
          body: "Next scheduled run will use the new value."
        });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="animate-fade-up">
      <CardHeader>
        <CardTitleWrap>
          <CardEyebrow>Authentication</CardEyebrow>
          <CardHeading>LinkedIn cookie</CardHeading>
        </CardTitleWrap>
        <Badge tone={t} dot>
          {meta.hasCookie ? (t === "warn" ? "Aging" : "Valid") : "Missing"}
        </Badge>
      </CardHeader>

      <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <Field
          label="Source"
          value={meta.updatedBy ? meta.updatedBy : "—"}
          icon={meta.hasCookie ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}
        />
        <Field label="Length" value={meta.length ? `${meta.length} chars` : "—"} />
        <Field label="Updated" value={relative(meta.updatedAt)} />
        <Field label="Age" value={meta.ageHours !== undefined ? `${meta.ageHours}h` : "—"} />
      </div>

      <div className="mt-5 flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
          <KeyRound className="h-3.5 w-3.5" /> Update cookie
        </Button>
        <Button variant="ghost" size="sm" onClick={() => window.location.reload()} aria-label="Refresh">
          <RefreshCw className="h-3.5 w-3.5" />
        </Button>
      </div>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Update LinkedIn cookie"
        description="Paste the value of your fresh `li_at` cookie. The value is stored in Upstash and used by the next GitHub Actions run."
      >
        <div className="space-y-3">
          <label className="text-xs text-ink-muted block">li_at value</label>
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="AQED..."
            spellCheck={false}
            autoComplete="off"
          />
          <p className="text-[11px] text-ink-subtle leading-relaxed">
            Tip: Chrome DevTools → Application → Cookies → linkedin.com → copy the <em>value</em> (not name=value).
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save} loading={saving} size="sm">
              Save cookie
            </Button>
          </div>
        </div>
      </Dialog>
    </Card>
  );
}

function CardTitleWrap({ children }: { children: React.ReactNode }) {
  return <div className="space-y-1">{children}</div>;
}

function Field({
  label,
  value,
  icon
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-[0.12em] text-ink-subtle">{label}</div>
      <div className="mt-1 inline-flex items-center gap-1.5 text-ink-strong font-mono text-[13px]">
        {icon ? <span className="text-ink-muted">{icon}</span> : null}
        {value}
      </div>
    </div>
  );
}
