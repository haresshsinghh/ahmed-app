import { db } from "@/lib/db";

/**
 * ChatPilot (WATI) public API client — Guppshup Loyalty se WhatsApp messages
 * bhejne ke liye. Same server par chatpilot.guppshup.in chal raha hai,
 * isliye internal calls localhost par jaati hain (fast + secure, public
 * network nahi).
 *
 * Har Guppshup client (shop) apna apna ChatPilot account rakhta hai —
 * unki organization ki API key + WhatsApp number (channel) shops table mein
 * store hota hai. Message usi client ke number se jaata hai.
 */

const CHATPILOT_BASE = process.env.CHATPILOT_API_URL || "http://127.0.0.1:5100";

export interface ChatPilotNumber {
  id: string;
  phone: string;
  name: string;
  status: string;
  test: boolean;
}

// Idempotent — once per process: ensure shops table has the chatpilot columns
// (production DB par columns seed script se aaye hote hain; ye safety net
// hai ki app restart ke baad bhi code crash na kare).
let ensured = false;
export async function ensureChatPilotColumns(): Promise<void> {
  if (ensured) return;
  await db.exec("ALTER TABLE shops ADD COLUMN IF NOT EXISTS chatpilot_api_key TEXT DEFAULT ''");
  await db.exec("ALTER TABLE shops ADD COLUMN IF NOT EXISTS chatpilot_channel_id TEXT DEFAULT ''");
  ensured = true;
}

export interface ChatPilotConfig {
  configured: boolean;
  apiKey: string;
  channelId: string;
}

export async function getChatPilotConfig(shopId: string): Promise<ChatPilotConfig> {
  await ensureChatPilotColumns();
  const row = (await db.prepare(
    "SELECT chatpilot_api_key, chatpilot_channel_id FROM shops WHERE id = ?"
  ).get(shopId)) as any;
  const apiKey: string = row?.chatpilot_api_key || "";
  const channelId: string = row?.chatpilot_channel_id || "";
  return { configured: !!apiKey, apiKey, channelId };
}

/** 10-digit ya +91 wale mobile ko digits-only e164 ("919876543210") mein */
export function toE164Digits(mobile: string): string {
  let d = String(mobile || "").replace(/\D/g, "");
  if (d.length === 10) d = "91" + d;
  return d;
}

async function chatpilotFetch(
  path: string,
  apiKey: string,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; json: any }> {
  const res = await fetch(CHATPILOT_BASE + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, json };
}

/** Connected WhatsApp numbers (org ke, API key se). */
export async function listNumbers(apiKey: string): Promise<ChatPilotNumber[]> {
  const { ok, status, json } = await chatpilotFetch("/api/public/v1/numbers", apiKey);
  if (!ok) {
    const msg = json?.error?.message || json?.message || `ChatPilot API ${status}`;
    const code = json?.error?.code || "";
    throw new Error(
      code === "UNAUTHORIZED" || status === 401
        ? `API key invalid lag rahi hai — ChatPilot Settings → API keys se nayi key banayein (${msg})`
        : `ChatPilot numbers load nahi hue: ${msg}`
    );
  }
  return Array.isArray(json?.data) ? json.data : [];
}

export interface SendResult {
  ok: boolean;
  error?: string;
  code?: string;
  messageId?: string;
}

/**
 * Text message bhejo (ChatPilot public API).
 * Note: proactive message (customer ne pehle msg nahi kiya) Meta ke liye
 * approved template maangta hai — jab tak templates ban na, aisa message
 * 422 OUTSIDE_SERVICE_WINDOW de sakta hai. Ye error as-is upar bheja jata hai.
 */
export async function sendText(opts: {
  apiKey: string;
  channelId?: string;
  to: string;
  body: string;
  idempotencyKey?: string;
}): Promise<SendResult> {
  const payload: Record<string, unknown> = {
    to: toE164Digits(opts.to),
    type: "text",
    text: { body: opts.body },
  };
  if (opts.channelId) payload.channelId = opts.channelId;
  if (opts.idempotencyKey) payload.idempotencyKey = opts.idempotencyKey;

  const { ok, status, json } = await chatpilotFetch("/api/public/v1/messages", opts.apiKey, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!ok) {
    return {
      ok: false,
      code: json?.error?.code,
      error:
        json?.error?.message ||
        (status === 422
          ? "Message window band hai (customer ne 24h mein msg nahi kiya) — Meta template chahiye"
          : `ChatPilot error (HTTP ${status})`),
    };
  }
  return { ok: true, messageId: json?.data?.id };
}
