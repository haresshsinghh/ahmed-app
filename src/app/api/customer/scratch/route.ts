import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mobile = searchParams.get("mobile");
  const code = searchParams.get("code");

  if (!mobile || !code) {
    return NextResponse.json({ error: "Mobile and code required" }, { status: 400 });
  }

  const customer = await db.prepare("SELECT id FROM customers WHERE mobile = ?").get(mobile) as any;
  if (!customer) return NextResponse.json({ error: "Invalid" }, { status: 404 });

  const card = await db.prepare("SELECT * FROM scratch_cards WHERE unique_code = ? AND customer_id = ?").get(code, customer.id) as any;
  if (!card) return NextResponse.json({ error: "Card not found" }, { status: 404 });

  const name = card.reward_type === "points" ? `${card.reward_value} Bonus Points` :
    card.reward_type === "gift_coupon" ? `Coupon: ${card.reward_value}` :
    card.reward_type === "none" ? "No Reward" : card.reward_value;

  return NextResponse.json({
    card: {
      id: card.id,
      unique_code: card.unique_code,
      reward_type: card.reward_type,
      reward_value: card.reward_value,
      reward_name: name,
      is_scratched: card.is_scratched,
      expires_at: card.expires_at,
    }
  });
}
