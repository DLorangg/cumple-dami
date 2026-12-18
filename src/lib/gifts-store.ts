import { createHash } from "crypto";
import { EVENT_CONFIG } from "@/config/event";

export interface GiftPublicState {
  reserved: boolean;
  ownedByCaller: boolean;
}

export type GiftStateMap = Record<string, GiftPublicState>;

const KEY_PREFIX = "cumple_dami:gift:";

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function isSharedStoreConfigured(): boolean {
  return getRedisConfig() !== null;
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function isValidGiftId(giftId: string): boolean {
  return EVENT_CONFIG.gifts.some((gift) => gift.id === giftId);
}

async function redisCommand<T = unknown>(
  args: (string | number)[]
): Promise<T> {
  const cfg = getRedisConfig();
  if (!cfg) {
    throw new Error("Redis no configurado");
  }

  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Error de almacenamiento (${res.status})`);
  }

  const data = (await res.json()) as { result?: T; error?: string };
  if (data.error) {
    throw new Error(data.error);
  }
  return data.result as T;
}

export async function getAllGiftStates(
  callerTokens: Record<string, string>
): Promise<{ mode: "shared" | "local"; gifts: GiftStateMap }> {
  const base: GiftStateMap = {};
  for (const gift of EVENT_CONFIG.gifts) {
    base[gift.id] = { reserved: false, ownedByCaller: false };
  }

  if (!isSharedStoreConfigured()) {
    return { mode: "local", gifts: base };
  }

  const keys = EVENT_CONFIG.gifts.map((g) => `${KEY_PREFIX}${g.id}`);
  if (keys.length === 0) {
    return { mode: "shared", gifts: base };
  }

  const values = await redisCommand<(string | null)[]>(["MGET", ...keys]);

  EVENT_CONFIG.gifts.forEach((gift, index) => {
    const raw = values?.[index];
    if (typeof raw === "string" && raw.startsWith("1|")) {
      const storedHash = raw.slice(2);
      const callerToken = callerTokens[gift.id];
      const callerHash = callerToken ? hashToken(callerToken) : null;
      base[gift.id] = {
        reserved: true,
        ownedByCaller: Boolean(callerHash && callerHash === storedHash),
      };
    }
  });

  return { mode: "shared", gifts: base };
}

export async function reserveGiftInStore(
  giftId: string,
  rawToken: string
): Promise<void> {
  const tokenHash = hashToken(rawToken);
  const lua = `
    local cur = redis.call('GET', KEYS[1])
    if cur and string.sub(cur, 1, 2) == '1|' then
      return 0
    end
    redis.call('SET', KEYS[1], '1|' .. ARGV[1])
    return 1
  `;

  const result = await redisCommand<number>([
    "EVAL",
    lua,
    1,
    `${KEY_PREFIX}${giftId}`,
    tokenHash,
  ]);

  if (result !== 1) {
    throw new Error("Ese regalo ya fue reservado recién por otra persona.");
  }
}

export async function releaseGiftInStore(
  giftId: string,
  rawToken: string
): Promise<void> {
  const tokenHash = hashToken(rawToken);
  const lua = `
    local cur = redis.call('GET', KEYS[1])
    if not cur or string.sub(cur, 1, 2) ~= '1|' then
      return 1
    end
    if cur ~= ('1|' .. ARGV[1]) then
      return -1
    end
    redis.call('DEL', KEYS[1])
    return 1
  `;

  const result = await redisCommand<number>([
    "EVAL",
    lua,
    1,
    `${KEY_PREFIX}${giftId}`,
    tokenHash,
  ]);

  if (result === -1) {
    throw new Error(
      "Solo se puede liberar desde el dispositivo que hizo la reserva."
    );
  }
}
