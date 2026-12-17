import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureChatPilotColumns, sendText } from "@/lib/chatpilot";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const shopId = (session?.user as any)?.shopId;
  if (!shopId) return NextResponse.json({ mode: "none", status: "inactive" });

  await ensureChatPilotColumns();
  const shop = (await db.prepare(
    "SELECT chatpilot_api_key, chatpilot_channel_id FROM shops WHERE id = ?"
  ).get(shopId)) as any;

  return NextResponse.json({
    mode: shop?.chatpilot_api_key ? "chatpilot" : "mock",
    status: "active",
    connected: !!shop?.chatpilot_api_key,
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const shopId = (session?.user as any)?.shopId;
  if (!shopId) return NextResponse.json({ error: "No shop associated" }, { status: 400 });

  try {
    await ensureChatPilotColumns();
    const body = await request.json();
    const { transactionId, customer_id, transaction_details, customer_name } = body;

    // Transaction detail: pehle explicit transactionId, warna us customer ki
    // latest transaction (transactions page customer_id bhejta hai).
    let transaction: any;
    if (transactionId) {
      transaction = await db.prepare(`
        SELECT rt.*, c.name as customer_name, c.mobile, s.name as shop_name
        FROM repair_transactions rt
        JOIN customers c ON rt.customer_id = c.id
        JOIN shops s ON rt.shop_id = s.id
        WHERE rt.id = ?
      `).get(transactionId) as any;
    } else if (customer_id) {
      transaction = await db.prepare(`
        SELECT rt.*, c.name as customer_name, c.mobile, s.name as shop_name
        FROM repair_transactions rt
        JOIN customers c ON rt.customer_id = c.id
        JOIN shops s ON rt.shop_id = s.id
        WHERE rt.customer_id = ? AND rt.shop_id = ?
        ORDER BY rt.created_at DESC LIMIT 1
      `).get(customer_id, shopId) as any;
    }

    if (!transaction) return NextResponse.json({ error: "Transaction not found" }, { status: 404 });

    const scratchCards = await db.prepare("SELECT unique_code FROM scratch_cards WHERE transaction_id = ? LIMIT 1").get(transaction.id) as any;
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "";
    const scratchLink = scratchCards ? `${baseUrl}/customer/scratch/${scratchCards.unique_code}` : "";
    const invoice = transaction_details?.invoice_number || transaction.invoice_number;

    const message = `*${transaction.shop_name} - Digital Invoice*

Thank you for visiting us!

*Invoice:* ${invoice}
*Customer:* ${transaction_details?.customer_name || transaction.customer_name}
*Mobile:* ${transaction.mobile}

*Details:*
${transaction.repair_description || "—"}
Brand: ${transaction.mobile_brand || 'N/A'}
Model: ${transaction.mobile_model || 'N/A'}

*Charges:*
Amount: Rs.${transaction.repair_charges}
Discount: Rs.${transaction.discount}
*Total: Rs.${transaction.final_amount}*
Payment: ${String(transaction.payment_mode || "").toUpperCase()}
Status: ${String(transaction.payment_status || "").toUpperCase()}

*Loyalty Points Earned:* ${transaction.points_earned} points

Scratch your bonus card: ${scratchLink}

Thank you for your business!`;

    const shop = (await db.prepare(
      "SELECT chatpilot_api_key, chatpilot_channel_id FROM shops WHERE id = ?"
    ).get(shopId)) as any;

    let logStatus = "mock_sent";
    let logError = "";
    let chatpilotSent = false;
    if (shop?.chatpilot_api_key) {
      const res = await sendText({
        apiKey: shop.chatpilot_api_key,
        channelId: shop.chatpilot_channel_id || undefined,
        to: transaction.mobile,
        body: message,
        idempotencyKey: `wa-${transaction.id}-${Date.now()}`,
      });
      chatpilotSent = res.ok;
      logStatus = res.ok ? "sent" : "failed";
      logError = res.error || "";
    }

    const logId = `wa_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db.prepare(`
      INSERT INTO whatsapp_logs (id, shop_id, transaction_id, customer_id, recipient, message_content, status, message_type, error_message)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      logId,
      shopId,
      transaction.id,
      transaction.customer_id,
      transaction.mobile,
      message,
      logStatus,
      "transaction_receipt",
      logError
    );

    return NextResponse.json({
      success: true,
      sent: chatpilotSent,
      mock: !chatpilotSent,
      error: chatpilotSent ? undefined : (logError || "ChatPilot not configured — mock log only"),
      message,
      recipient: transaction.mobile,
      scratchLink,
      logId,
    });
  } catch (error) {
    console.error("WhatsApp error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
