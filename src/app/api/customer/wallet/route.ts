import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const customerId = searchParams.get("customerId");

  if (!customerId) {
    return NextResponse.json({ error: "customerId required" }, { status: 400 });
  }

  const wallet = await db.prepare("SELECT * FROM loyalty_wallets WHERE customer_id = ?").get(customerId) as any;
  const transactions = await db.prepare(
    "SELECT * FROM loyalty_point_transactions WHERE customer_id = ? ORDER BY created_at DESC LIMIT 50"
  ).all(customerId);

  return NextResponse.json({
    wallet: wallet || { available_points: 0, total_earned_points: 0, scratch_bonus_points: 0, redeemed_points: 0 },
    transactions,
  });
}
