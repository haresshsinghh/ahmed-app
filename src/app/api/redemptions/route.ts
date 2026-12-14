import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

// GET /api/redemptions - List redemptions
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const customerId = searchParams.get("customer_id");

    let query = `
      SELECT r.*, g.name as gift_name, c.name as customer_name, c.mobile as customer_mobile
      FROM gift_redemptions r
      JOIN gifts g ON r.gift_id = g.id
      JOIN customers c ON r.customer_id = c.id
      WHERE r.shop_id = ?
    `;
    const params: any[] = [shopId];

    if (status) {
      query += " AND r.status = ?";
      params.push(status);
    }
    if (customerId) {
      query += " AND r.customer_id = ?";
      params.push(customerId);
    }

    query += " ORDER BY r.created_at DESC LIMIT 100";
    const redemptions = await db.prepare(query).all(...params) as any[];
    return NextResponse.json(redemptions);
  } catch (error) {
    console.error("Error fetching redemptions:", error);
    return NextResponse.json({ error: "Failed to fetch redemptions" }, { status: 500 });
  }
}

// POST /api/redemptions - Create redemption request
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const body = await request.json();
    const { customer_id, gift_id } = body;

    if (!customer_id || !gift_id) {
      return NextResponse.json({ error: "customer_id and gift_id are required" }, { status: 400 });
    }

    const gift = await db.prepare("SELECT * FROM gifts WHERE id = ? AND shop_id = ?").get(gift_id, shopId) as any;
    if (!gift) {
      return NextResponse.json({ error: "Gift not found" }, { status: 404 });
    }

    if (gift.stock_quantity <= 0) {
      return NextResponse.json({ error: "Gift is out of stock" }, { status: 400 });
    }

    const wallet = await db.prepare(
      "SELECT * FROM loyalty_wallets WHERE shop_id = ? AND customer_id = ?"
    ).get(shopId, customer_id) as any;

    if (!wallet) {
      return NextResponse.json({ error: "Customer wallet not found" }, { status: 404 });
    }

    if (wallet.available_points < gift.required_points) {
      return NextResponse.json({ error: "Insufficient points" }, { status: 400 });
    }

    const redemptionId = uuidv4();
    await db.prepare(`
      INSERT INTO gift_redemptions (id, shop_id, customer_id, gift_id, points_deducted, status)
      VALUES (?, ?, ?, ?, ?, 'pending')
    `).run(redemptionId, shopId, customer_id, gift_id, gift.required_points);

    const redemption = await db.prepare("SELECT * FROM gift_redemptions WHERE id = ?").get(redemptionId) as any;
    return NextResponse.json(redemption, { status: 201 });
  } catch (error) {
    console.error("Error creating redemption:", error);
    return NextResponse.json({ error: "Failed to create redemption" }, { status: 500 });
  }
}

// PATCH /api/redemptions?id=xxx - Approve/reject/deliver
export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const body = await request.json();
    const { status, admin_notes } = body;

    if (!id) {
      return NextResponse.json({ error: "Redemption ID is required" }, { status: 400 });
    }

    const redemption = await db.prepare("SELECT * FROM gift_redemptions WHERE id = ? AND shop_id = ?").get(id, shopId) as any;
    if (!redemption) {
      return NextResponse.json({ error: "Redemption not found" }, { status: 404 });
    }

    if (status === 'approved' && redemption.status === 'pending') {
      const wallet = await db.prepare(
        "SELECT * FROM loyalty_wallets WHERE shop_id = ? AND customer_id = ?"
      ).get(shopId, redemption.customer_id) as any;

      if (wallet) {
        await db.prepare(`
          UPDATE loyalty_wallets SET available_points = available_points - ?, redeemed_points = redeemed_points + ?, updated_at = datetime('now') WHERE id = ?
        `).run(redemption.points_deducted, redemption.points_deducted, wallet.id);
      }

      await db.prepare("UPDATE gifts SET stock_quantity = stock_quantity - 1 WHERE id = ?").run(redemption.gift_id);

      const pointTxId = uuidv4();
      await db.prepare(`
        INSERT INTO loyalty_point_transactions (id, shop_id, customer_id, wallet_id, transaction_type, points, reference_id, reference_type, notes, created_by)
        VALUES (?, ?, ?, ?, 'redeemed', ?, ?, 'gift_redemption', 'Redeemed for gift', ?)
      `).run(pointTxId, shopId, redemption.customer_id, wallet.id, -redemption.points_deducted, redemption.id, (session?.user as any)?.id);
    }

    await db.prepare(`
      UPDATE gift_redemptions SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?
    `).run(status, admin_notes || "", id);

    const updated = await db.prepare("SELECT * FROM gift_redemptions WHERE id = ?").get(id) as any;
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating redemption:", error);
    return NextResponse.json({ error: "Failed to update redemption" }, { status: 500 });
  }
}
