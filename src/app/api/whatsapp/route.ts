import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ mode: "mock", status: "active" });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const shopId = (session?.user as any)?.shopId;

  try {
    const body = await request.json();
    const { transactionId } = body;

    const transaction = await db.prepare(`
      SELECT rt.*, c.name as customer_name, c.mobile, s.name as shop_name
      FROM repair_transactions rt
      JOIN customers c ON rt.customer_id = c.id
      JOIN shops s ON rt.shop_id = s.id
      WHERE rt.id = ?
    `).get(transactionId) as any;

    if (!transaction) return NextResponse.json({ error: "Transaction not found" }, { status: 404 });

    const scratchCards = await db.prepare("SELECT unique_code FROM scratch_cards WHERE transaction_id = ? LIMIT 1").get(transactionId) as any;
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const scratchLink = scratchCards ? `${baseUrl}/customer/scratch/${scratchCards.unique_code}` : "";

    const message = `*${transaction.shop_name} - Digital Invoice*

Thank you for visiting us!

*Invoice:* ${transaction.invoice_number}
*Customer:* ${transaction.customer_name}
*Mobile:* ${transaction.mobile}

*Details:*
${transaction.repair_description || "—"}
Brand: ${transaction.mobile_brand || 'N/A'}
Model: ${transaction.mobile_model || 'N/A'}

*Charges:*
Amount: Rs.${transaction.repair_charges}
Discount: Rs.${transaction.discount}
*Total: Rs.${transaction.final_amount}*
Payment: ${transaction.payment_mode.toUpperCase()}
Status: ${transaction.payment_status.toUpperCase()}

*Loyalty Points Earned:* ${transaction.points_earned} points

Scratch your bonus card: ${scratchLink}

Thank you for your business!`;

    const logId = `wa_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db.prepare(`
      INSERT INTO whatsapp_logs (id, shop_id, transaction_id, customer_id, recipient, message_content, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(logId, shopId, transactionId, transaction.customer_id, transaction.mobile, message, "mock_sent");

    return NextResponse.json({
      success: true,
      message,
      mock: true,
      recipient: transaction.mobile,
      scratchLink,
      logId,
    });
  } catch (error) {
    console.error("WhatsApp error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
