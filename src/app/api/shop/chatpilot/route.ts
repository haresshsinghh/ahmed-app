import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  ensureChatPilotColumns,
  getChatPilotConfig,
  listNumbers,
  sendText,
} from "@/lib/chatpilot";

// GET /api/shop/chatpilot - status + connected numbers (apni key se live fetch)
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = session.user as any;
    if (user.role !== "shop_admin" || !user.shopId) {
      return NextResponse.json(
        { error: "Ye feature sirf shop admin ke liye hai" },
        { status: 403 }
      );
    }
    await ensureChatPilotColumns();

    const cfg = await getChatPilotConfig(user.shopId);
    let numbers: any[] = [];
    let numbersError: string | null = null;
    if (cfg.apiKey) {
      try {
        numbers = await listNumbers(cfg.apiKey);
      } catch (e: any) {
        numbersError = e.message;
      }
    }
    return NextResponse.json({
      configured: cfg.configured,
      channelId: cfg.channelId,
      numbers,
      numbersError,
    });
  } catch (error) {
    console.error("ChatPilot status error:", error);
    return NextResponse.json({ error: "Failed to load ChatPilot status" }, { status: 500 });
  }
}

// POST /api/shop/chatpilot - apni ChatPilot API key + WhatsApp number save karo
// body: { apiKey?, channelId?, testNumber? (sirf save, message bhejna alag) }
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = session.user as any;
    if (user.role !== "shop_admin" || !user.shopId) {
      return NextResponse.json(
        { error: "Ye feature sirf shop admin ke liye hai" },
        { status: 403 }
      );
    }
    await ensureChatPilotColumns();

    const body = await request.json();
    const { apiKey, channelId, test: doTest, testNumber } = body;
    const shopId = user.shopId;

    const current = await getChatPilotConfig(shopId);
    const newKey = apiKey !== undefined ? String(apiKey).trim() : current.apiKey;
    const newChannel = channelId !== undefined ? String(channelId).trim() : current.channelId;

    await db.prepare(
      "UPDATE shops SET chatpilot_api_key = ?, chatpilot_channel_id = ?, updated_at = now() WHERE id = ?"
    ).run(newKey, newChannel, shopId);

    const auditId = Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    await db.prepare(
      "INSERT INTO audit_logs (id, shop_id, admin_id, action, entity_type, entity_id, new_values) VALUES (?, ?, ?, ?, 'shop', ?, ?)"
    ).run(
      auditId,
      shopId,
      user.id,
      "connect_chatpilot",
      shopId,
      JSON.stringify({ setKey: apiKey !== undefined, setChannel: channelId !== undefined })
    );

    let testResult: any = null;
    if (doTest) {
      const phone =
        testNumber ||
        (await db.prepare("SELECT mobile FROM customers WHERE shop_id = ? ORDER BY created_at DESC LIMIT 1").get(shopId) as any)?.mobile;
      if (newKey && phone) {
        testResult = await sendText({
          apiKey: newKey,
          channelId: newChannel || undefined,
          to: phone,
          body: `Namaste! Ye ek test message hai ${newChannel ? "aapke connected WhatsApp number se" : ""} — Guppshup Loyalty se WhatsApp integration theek kaam kar raha hai.`,
          idempotencyKey: `test-${Date.now()}`,
        });
      } else {
        testResult = { ok: false, error: "Test ke liye API key aur customer number dono chahiye" };
      }
    }

    return NextResponse.json({
      success: true,
      configured: !!newKey,
      channelId: newChannel,
      test: testResult,
    });
  } catch (error) {
    console.error("ChatPilot save error:", error);
    return NextResponse.json({ error: "ChatPilot settings save nahi hui" }, { status: 500 });
  }
}
