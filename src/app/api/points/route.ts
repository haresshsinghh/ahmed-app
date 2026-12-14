import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

// POST /api/points - Adjust points (add/deduct)
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const body = await request.json();
    const { customer_id, points, type, reason } = body;

    if (!customer_id || !points || !type || !reason) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const wallet = await db.prepare(
      "SELECT * FROM loyalty_wallets WHERE shop_id = ? AND customer_id = ?"
    ).get(shopId, customer_id) as any;

    if (!wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    const pointsNum = Number(points);
    const isAdd = type === "add";

    if (!isAdd && wallet.available_points < pointsNum) {
      return NextResponse.json({ error: "Insufficient points" }, { status: 400 });
    }

    if (pointsNum <= 0) {
      return NextResponse.json({ error: "Points must be greater than 0" }, { status: 400 });
    }

    const updatedAvailable = isAdd
      ? wallet.available_points + pointsNum
      : wallet.available_points - pointsNum;

    const updatedAdjusted = isAdd
      ? wallet.adjusted_points + pointsNum
      : wallet.adjusted_points - pointsNum;

    await db.prepare(`
      UPDATE loyalty_wallets SET available_points = ?, adjusted_points = ?, updated_at = datetime('now') WHERE id = ?
    `).run(updatedAvailable, updatedAdjusted, wallet.id);

    const actualPoints = isAdd ? pointsNum : -pointsNum;

    const pointTxId = uuidv4();
    await db.prepare(`
      INSERT INTO loyalty_point_transactions (id, shop_id, customer_id, wallet_id, transaction_type, points, notes, created_by)
      VALUES (?, ?, ?, ?, 'adjusted', ?, ?, ?)
    `).run(pointTxId, shopId, customer_id, wallet.id, actualPoints, reason, (session?.user as any)?.id);

    const auditId = uuidv4();
    await db.prepare(`
      INSERT INTO audit_logs (id, shop_id, admin_id, action, entity_type, entity_id, new_values)
      VALUES (?, ?, ?, 'adjust_points', 'wallet', ?, ?)
    `).run(auditId, shopId, (session?.user as any)?.id, wallet.id, JSON.stringify({ points: actualPoints, reason }));

    const updatedWallet = await db.prepare("SELECT * FROM loyalty_wallets WHERE id = ?").get(wallet.id) as any;
    return NextResponse.json(updatedWallet);
  } catch (error) {
    console.error("Error adjusting points:", error);
    return NextResponse.json({ error: "Failed to adjust points" }, { status: 500 });
  }
}

// GET /api/points - Get wallet for customer
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get("customer_id");

    if (!customerId) {
      return NextResponse.json({ error: "customer_id is required" }, { status: 400 });
    }

    const wallet = await db.prepare(
      "SELECT * FROM loyalty_wallets WHERE shop_id = ? AND customer_id = ?"
    ).get(shopId, customerId) as any;

    if (!wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    const transactions = await db.prepare(
      "SELECT * FROM loyalty_point_transactions WHERE shop_id = ? AND customer_id = ? ORDER BY created_at DESC LIMIT 50"
    ).all(shopId, customerId) as any[];

    return NextResponse.json({ ...wallet, transactions });
  } catch (error) {
    console.error("Error fetching points:", error);
    return NextResponse.json({ error: "Failed to fetch points" }, { status: 500 });
  }
}
