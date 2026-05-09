import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { getWebhookInfo, setWebhook } from "@/lib/telegram";

/**
 * One-shot helper: register the Telegram webhook URL with Telegram's API.
 * Call from the dashboard once after deploy:
 *   POST /api/telegram/set-webhook  (auth required)
 */
export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, data: await getWebhookInfo() });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "TELEGRAM_WEBHOOK_SECRET is not set" },
      { status: 503 }
    );
  }
  const url = new URL(req.url);
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    `${url.protocol}//${url.host}`;
  const webhookUrl = `${appUrl.replace(/\/$/, "")}/api/telegram/webhook`;
  const result = await setWebhook(webhookUrl, secret);
  return NextResponse.json({ ok: true, data: { webhookUrl, telegram: result } });
}
