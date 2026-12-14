import { NextResponse } from "next/server";
import { db } from "@/lib/db";

function getShopId(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  try {
    const payload = JSON.parse(Buffer.from(authHeader.replace("Bearer ", "").split(".")[1], "base64").toString());
    return payload.shopId || null;
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  const shopId = getShopId(authHeader!);
  if (!shopId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "overview";

  const totalTransactions = ((await db.prepare("SELECT COUNT(*) as cnt FROM repair_transactions WHERE shop_id = ?").get(shopId)) as any).cnt;
  const revenueData = (await db.prepare("SELECT COALESCE(SUM(final_amount), 0) as val, COALESCE(SUM(repair_charges), 0) as charges, COALESCE(SUM(discount), 0) as discounts FROM repair_transactions WHERE shop_id = ?").get(shopId)) as any;
  const totalCustomers = ((await db.prepare("SELECT COUNT(*) as cnt FROM customers WHERE shop_id = ?").get(shopId)) as any).cnt;
  const totalPoints = ((await db.prepare("SELECT COALESCE(SUM(total_earned_points), 0) as val FROM loyalty_wallets WHERE shop_id = ?").get(shopId)) as any).val;
  const totalScratchCards = ((await db.prepare("SELECT COUNT(*) as cnt FROM scratch_cards WHERE shop_id = ?").get(shopId)) as any).cnt;
  const totalGiftsRedeemed = ((await db.prepare("SELECT COUNT(*) as cnt FROM gift_redemptions WHERE shop_id = ? AND status IN ('approved','delivered')").get(shopId)) as any).cnt;

  const topCustomers = await db.prepare(`
    SELECT c.id, c.name, c.mobile,
      (SELECT COUNT(*) FROM repair_transactions WHERE customer_id = c.id) as visit_count,
      (SELECT COALESCE(SUM(final_amount), 0) FROM repair_transactions WHERE customer_id = c.id) as total_spent,
      (SELECT COALESCE(available_points, 0) FROM loyalty_wallets WHERE customer_id = c.id) as available_points
    FROM customers c WHERE c.shop_id = ? ORDER BY total_spent DESC LIMIT 10
  `).all(shopId);

  const dailyRevenue = await db.prepare(`
    SELECT transaction_date::date as transaction_date,
      COALESCE(SUM(final_amount), 0) as revenue, COUNT(*) as transactions
    FROM repair_transactions WHERE shop_id = $1 GROUP BY transaction_date::date
    ORDER BY transaction_date DESC LIMIT 30
  `).all(shopId);

  const brandStats = await db.prepare(`
    SELECT mobile_brand, COUNT(*) as count, COALESCE(SUM(final_amount), 0) as revenue
    FROM repair_transactions WHERE shop_id = ? AND mobile_brand != ''
    GROUP BY mobile_brand ORDER BY count DESC LIMIT 10
  `).all(shopId);

  return NextResponse.json({
    summary: {
      total_transactions: totalTransactions,
      total_revenue: revenueData?.val || 0,
      total_charges: revenueData?.charges || 0,
      total_discounts: revenueData?.discounts || 0,
      total_customers: totalCustomers,
      total_points_issued: totalPoints,
      total_scratch_cards: totalScratchCards,
      total_gifts_redeemed: totalGiftsRedeemed,
    },
    topCustomers,
    dailyRevenue: dailyRevenue.reverse(),
    brandStats,
  });
}
