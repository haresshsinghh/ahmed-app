import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ mobile: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const { mobile } = await params;

    const customer = await db.prepare(
      "SELECT * FROM customers WHERE shop_id = ? AND mobile = ? AND is_active = 1"
    ).get(shopId, mobile) as any;

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const wallet = await db.prepare(
      "SELECT * FROM loyalty_wallets WHERE shop_id = ? AND customer_id = ?"
    ).get(shopId, customer.id) as any;

    const transactions = await db.prepare(
      "SELECT * FROM repair_transactions WHERE shop_id = ? AND customer_id = ? ORDER BY transaction_date DESC LIMIT 10"
    ).all(shopId, customer.id) as any[];

    return NextResponse.json({
      customer,
      wallet,
      transactions
    });
  } catch (error) {
    console.error("Error fetching customer:", error);
    return NextResponse.json({ error: "Failed to fetch customer" }, { status: 500 });
  }
}
