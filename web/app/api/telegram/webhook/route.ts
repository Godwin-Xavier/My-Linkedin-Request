import { NextResponse } from "next/server";
import {
  clearAwaitingCookie,
  getAwaitingCookie,
  getCookieMeta,
  isKvConfigured,
  setAwaitingCookie,
  setCookie
} from "@/lib/kv";
import { dispatchWorkflow, isGithubConfigured } from "@/lib/github";
import { expectedChatId, sendMessage, type TelegramUpdate } from "@/lib/telegram";

export const runtime = "nodejs";

const HELP = [
  "<b>LinkedIn Outreach bot</b>",
  "",
  "/status — current health, today's invite count, cookie age",
  "/run — trigger an immediate workflow_dispatch run",
  "/cookie — start the cookie-refresh flow (paste your fresh <code>li_at</code>)",
  "/help — show this list"
].join("\n");

function authorised(req: Request): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!expected) return false;
  const got = req.headers.get("x-telegram-bot-api-secret-token");
  return got === expected;
}

export async function POST(req: Request) {
  if (!authorised(req)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let update: TelegramUpdate;
  try {
    update = (await req.json()) as TelegramUpdate;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const msg = update.message;
  if (!msg || !msg.text) {
    return NextResponse.json({ ok: true });
  }

  const chatId = String(msg.chat.id);
  const allowed = expectedChatId();
  if (allowed && chatId !== allowed) {
    // Silently ignore — never tell unknown chats anything.
    return NextResponse.json({ ok: true });
  }

  const text = msg.text.trim();

  try {
    // If user is mid cookie-refresh flow, treat the next non-command message as the value.
    if (isKvConfigured() && !text.startsWith("/") && (await getAwaitingCookie(chatId))) {
      let value = text;
      if (value.toLowerCase().startsWith("li_at=")) value = value.slice(6);
      if (value.includes(";")) value = value.split(";")[0].trim();
      if (value.length < 50) {
        await sendMessage(
          chatId,
          "That doesn't look like a full <code>li_at</code> value. Try again, or send /cookie to restart."
        );
        return NextResponse.json({ ok: true });
      }
      const meta = await setCookie(value, "telegram");
      await clearAwaitingCookie(chatId);
      await sendMessage(
        chatId,
        `<b>Cookie saved</b> · ${meta.length} chars\n\nNext scheduled run will use it.\nReply /run to test now.`
      );
      return NextResponse.json({ ok: true });
    }

    const cmd = text.split(/\s+/)[0].toLowerCase();
    switch (cmd) {
      case "/start":
      case "/help":
        await sendMessage(chatId, HELP);
        break;

      case "/status": {
        const cookie = isKvConfigured()
          ? await getCookieMeta()
          : { hasCookie: false, length: 0 };
        const lines = [
          "<b>Status</b>",
          cookie.hasCookie
            ? `Cookie: ✅ ${cookie.length} chars · ${cookie.ageHours ?? "?"}h old · via ${cookie.updatedBy ?? "?"}`
            : "Cookie: ❌ not in Upstash (workflow falls back to GitHub Secret)",
          `KV: ${isKvConfigured() ? "✅" : "❌"} · GitHub: ${isGithubConfigured() ? "✅" : "❌"}`
        ];
        await sendMessage(chatId, lines.join("\n"));
        break;
      }

      case "/run":
        if (!isGithubConfigured()) {
          await sendMessage(chatId, "❌ GITHUB_TOKEN not configured on the dashboard.");
          break;
        }
        await dispatchWorkflow("telegram");
        await sendMessage(chatId, "🚀 Dispatched. Check the dashboard or repo Actions tab.");
        break;

      case "/cookie":
        if (!isKvConfigured()) {
          await sendMessage(chatId, "❌ Upstash not configured. Can't store the cookie.");
          break;
        }
        await setAwaitingCookie(chatId, 300);
        await sendMessage(
          chatId,
          [
            "<b>Reply with your fresh <code>li_at</code> cookie value.</b>",
            "",
            "1. Open LinkedIn in your browser, sign in",
            "2. DevTools → Application → Cookies → linkedin.com",
            "3. Copy the <i>value</i> of <code>li_at</code> (paste only the value, not name=value)",
            "",
            "I'll wait 5 minutes."
          ].join("\n")
        );
        break;

      default:
        await sendMessage(chatId, "Unknown command. Send /help.");
    }
  } catch (err) {
    await sendMessage(
      chatId,
      `⚠️ Error handling command: ${err instanceof Error ? err.message : String(err)}`
    ).catch(() => undefined);
  }

  return NextResponse.json({ ok: true });
}
