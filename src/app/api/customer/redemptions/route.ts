import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mobile = searchParams.get("mobile");

  if (!mobile) return NextResponse.json({ error: "Mobile required" }, { status: 400 });

  const customer = await db.prepare("SELECT id, shop_id FROM customers WHERE mobile = ?").get(mobile) as any;
  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const redemptions = await db.prepare(`
    SELECT gr.*, g.name as gift_name, g.image_url, g.required_points
    FROM gift_redemptions gr
    JOIN gifts g ON gr.gift_id = g.id
    WHERE gr.customer_id = ? AND gr.shop_id = ?
    ORDER BY gr.created_at DESC
  `).all(customer.id, customer.shop_id);

  return NextResponse.json(redemptions);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { mobile, giftId } = body;
    if (!mobile || !giftId) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const customer = await db.prepare("SELECT id, shop_id FROM customers WHERE mobile = ?").get(mobile) as any;
    if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const gift = await db.prepare("SELECT * FROM gifts WHERE id = ? AND is_active = 1").get(giftId) as any;
    if (!gift) return NextResponse.json({ error: "Gift not available" }, { status: 404 });

    const wallet = await db.prepare("SELECT * FROM loyalty_wallets WHERE customer_id = ?").get(customer.id) as any;
    if (!wallet || wallet.available_points < gift.required_points) {
      return NextResponse.json({ error: "Insufficient points", needed: gift.required_points, available: wallet?.available_points || 0 }, { status: 400 });
    }

    if (gift.stock_quantity === 0) {
      return NextResponse.json({ error: "Out of stock" }, { status: 400 });
    }

    const existing = await db.prepare("SELECT * FROM gift_redemptions WHERE customer_id = ? AND gift_id = ? AND status = 'pending'").get(customer.id, giftId) as any;
    if (existing) return NextResponse.json({ error: "Already requested" }, { status: 400 });

    const id = `red_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db.prepare("INSERT INTO gift_redemptions (id, shop_id, customer_id, gift_id, points_deducted, status) VALUES (?, ?, ?, ?, ?, 'pending')")
      .run(id, customer.shop_id, customer.id, giftId, gift.required_points);

    await db.prepare("UPDATE loyalty_wallets SET available_points = available_points - ?, updated_at = datetime('now') WHERE customer_id = ?").run(gift.required_points, customer.id);

    const ptId = `pt_${Date.now()}`;
    await db.prepare("INSERT INTO loyalty_point_transactions (id, shop_id, customer_id, wallet_id, transaction_type, points, reference_id, reference_type, notes) VALUES (?, ?, ?, ?, 'redeemed', ?, ?, 'gift_redemption', ?)")
      .run(ptId, customer.shop_id, customer.id, wallet.id, -gift.required_points, id, `Redeemed: ${gift.name}`);

    if (gift.stock_quantity > 0) {
      await db.prepare("UPDATE gifts SET stock_quantity = stock_quantity - 1 WHERE id = ?").run(giftId);
    }

    return NextResponse.json({ id, success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
