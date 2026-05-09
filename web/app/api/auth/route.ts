import { NextResponse } from "next/server";
import { z } from "zod";
import { checkPassword, issueSessionCookie } from "@/lib/auth";

const Body = z.object({ password: z.string().min(1).max(200) });

export async function POST(req: Request) {
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid body" }, { status: 400 });
  }
  const ok = await checkPassword(body.password);
  if (!ok) {
    // Constant-ish delay to slow brute force
    await new Promise((r) => setTimeout(r, 350));
    return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  await issueSessionCookie(res);
  return res;
}
