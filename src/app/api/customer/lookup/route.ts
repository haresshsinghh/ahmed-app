import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/customer/lookup - No auth required (public customer lookup)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { mobile } = body;

    if (!mobile) {
      return NextResponse.json({ error: "Mobile number required" }, { status: 400 });
    }

    const customer = await db.prepare("SELECT id, name, mobile, created_at FROM customers WHERE mobile = ?").get(mobile);

    if (!customer) {
      return NextResponse.json({ exists: false, message: "Not registered" }, { status: 200 });
    }

    const wallet = await db.prepare("SELECT * FROM loyalty_wallets WHERE customer_id = ?").get((customer as any).id);

    return NextResponse.json({
      exists: true,
      customer: { ...(customer as any), password_hash: undefined },
      wallet: wallet || null,
    });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
