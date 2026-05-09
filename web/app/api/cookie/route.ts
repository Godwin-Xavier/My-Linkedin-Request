import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthed } from "@/lib/auth";
import { getCookieMeta, isKvConfigured, setCookie } from "@/lib/kv";

const Body = z.object({
  value: z
    .string()
    .min(50, "li_at value looks too short")
    .max(2000, "li_at value looks too long")
});

export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!isKvConfigured()) {
    return NextResponse.json({ ok: true, data: { hasCookie: false, length: 0 } });
  }
  return NextResponse.json({ ok: true, data: await getCookieMeta() });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!isKvConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Upstash is not configured" },
      { status: 503 }
    );
  }
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch (err) {
    const msg = err instanceof z.ZodError ? err.errors[0]?.message ?? "invalid" : "invalid";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
  let value = body.value.trim();
  // tolerate "li_at=..." or "li_at=...;"
  if (value.toLowerCase().startsWith("li_at=")) value = value.slice(6);
  if (value.includes(";")) value = value.split(";")[0].trim();

  const meta = await setCookie(value, "dashboard");
  return NextResponse.json({ ok: true, data: meta });
}
