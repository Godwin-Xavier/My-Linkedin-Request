import { Redis } from "@upstash/redis";
import { KV_KEYS, type CookieMeta, type RunRecord } from "./types";

let _client: Redis | null = null;

function client(): Redis {
  if (_client) return _client;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error("Upstash Redis env vars are not set");
  }
  _client = new Redis({ url, token });
  return _client;
}

export function isKvConfigured(): boolean {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

export async function getCookie(): Promise<string | null> {
  return (await client().get<string>(KV_KEYS.cookie)) ?? null;
}

export async function setCookie(value: string, by: "telegram" | "dashboard"): Promise<CookieMeta> {
  const meta: CookieMeta = {
    hasCookie: true,
    length: value.length,
    updatedAt: new Date().toISOString(),
    updatedBy: by
  };
  const r = client();
  await r.set(KV_KEYS.cookie, value);
  await r.set(KV_KEYS.cookieMeta, meta);
  return meta;
}

export async function getCookieMeta(): Promise<CookieMeta> {
  const r = client();
  const [value, meta] = await Promise.all([
    r.get<string>(KV_KEYS.cookie),
    r.get<CookieMeta>(KV_KEYS.cookieMeta)
  ]);
  if (!value) {
    return { hasCookie: false, length: 0 };
  }
  const ageHours = meta?.updatedAt
    ? Math.floor((Date.now() - new Date(meta.updatedAt).getTime()) / 3_600_000)
    : undefined;
  return {
    hasCookie: true,
    length: value.length,
    updatedAt: meta?.updatedAt,
    updatedBy: meta?.updatedBy ?? "secret",
    ageHours
  };
}

const RUNS_LIMIT = 30;

export async function listRuns(limit = 10): Promise<RunRecord[]> {
  const arr = (await client().lrange<RunRecord>(KV_KEYS.runsList, 0, limit - 1)) ?? [];
  return arr;
}

export async function pushRun(run: RunRecord): Promise<void> {
  const r = client();
  await r.lpush(KV_KEYS.runsList, run);
  await r.ltrim(KV_KEYS.runsList, 0, RUNS_LIMIT - 1);
}

export async function getAwaitingCookie(chatId: string | number): Promise<boolean> {
  const v = await client().get<number | string>(KV_KEYS.awaitingCookie(chatId));
  return v !== null && v !== undefined;
}

export async function setAwaitingCookie(chatId: string | number, ttlSeconds = 300): Promise<void> {
  await client().set(KV_KEYS.awaitingCookie(chatId), 1, { ex: ttlSeconds });
}

export async function clearAwaitingCookie(chatId: string | number): Promise<void> {
  await client().del(KV_KEYS.awaitingCookie(chatId));
}
