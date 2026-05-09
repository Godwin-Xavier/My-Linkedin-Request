"use client";
import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "./ui/Button";
import { useToast } from "./ui/Toast";

export function ManualTriggerButton() {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  async function trigger() {
    setLoading(true);
    try {
      const res = await fetch("/api/runs/trigger", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toast.push({
          tone: "error",
          title: "Couldn't trigger run",
          body: json.error ?? `HTTP ${res.status}`
        });
      } else {
        toast.push({
          tone: "success",
          title: "Run dispatched",
          body: "GitHub Actions has accepted the trigger. Check the runs table in ~30s."
        });
      }
    } catch (err) {
      toast.push({
        tone: "error",
        title: "Network error",
        body: err instanceof Error ? err.message : String(err)
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={trigger} loading={loading} size="md" className="w-full">
      {!loading && <Play className="h-3.5 w-3.5" fill="currentColor" />}
      Run now
    </Button>
  );
}
