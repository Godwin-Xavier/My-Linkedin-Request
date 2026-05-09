"use client";
import * as React from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "success" | "error" | "info";
type Toast = { id: number; tone: Tone; title: string; body?: string };

const ToastCtx = React.createContext<{
  push: (t: Omit<Toast, "id">) => void;
} | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const push = React.useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { ...t, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4500);
  }, []);
  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto surface-raised animate-fade-up flex gap-3 p-3.5 text-sm",
              t.tone === "success" && "border-success/30",
              t.tone === "error" && "border-danger/30",
              t.tone === "info" && "border-line"
            )}
          >
            <span className="mt-0.5 shrink-0">
              {t.tone === "success" ? (
                <CheckCircle2 className="h-4 w-4 text-success" />
              ) : t.tone === "error" ? (
                <AlertCircle className="h-4 w-4 text-danger" />
              ) : (
                <Info className="h-4 w-4 text-accent-300" />
              )}
            </span>
            <div className="min-w-0">
              <div className="font-medium text-ink-strong leading-tight">{t.title}</div>
              {t.body ? <div className="mt-0.5 text-ink-muted text-[13px]">{t.body}</div> : null}
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
