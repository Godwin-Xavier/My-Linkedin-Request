const TG_API = "https://api.telegram.org";

function token(): string {
  const t = process.env.TELEGRAM_BOT_TOKEN;
  if (!t) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  return t;
}

export function expectedChatId(): string {
  return process.env.TELEGRAM_CHAT_ID ?? "";
}

type SendOptions = {
  parseMode?: "HTML" | "MarkdownV2";
  disablePreview?: boolean;
  replyToMessageId?: number;
};

export async function sendMessage(
  chatId: string | number,
  text: string,
  options: SendOptions = {}
): Promise<void> {
  const res = await fetch(`${TG_API}/bot${token()}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: options.parseMode ?? "HTML",
      disable_web_page_preview: options.disablePreview ?? true,
      reply_to_message_id: options.replyToMessageId
    })
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Telegram sendMessage failed: ${res.status} ${body}`);
  }
}

export async function setWebhook(url: string, secretToken: string): Promise<unknown> {
  const res = await fetch(`${TG_API}/bot${token()}/setWebhook`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      url,
      secret_token: secretToken,
      allowed_updates: ["message"],
      drop_pending_updates: true
    })
  });
  return res.json();
}

export async function getWebhookInfo(): Promise<unknown> {
  const res = await fetch(`${TG_API}/bot${token()}/getWebhookInfo`);
  return res.json();
}

export type TelegramUpdate = {
  update_id: number;
  message?: {
    message_id: number;
    from?: { id: number; first_name?: string; username?: string };
    chat: { id: number; type: string };
    date: number;
    text?: string;
  };
};
