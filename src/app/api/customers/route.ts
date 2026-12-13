import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";

    let query = "SELECT * FROM customers WHERE shop_id = ?";
    const params: any[] = [shopId];

    if (search) {
      query += " AND (name LIKE ? OR mobile LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " ORDER BY created_at DESC";

    const customers = db.prepare(query).all(...params) as any[];
    return NextResponse.json(customers);
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const body = await request.json();
    const { name, mobile, email } = body;

    if (!name || !mobile) {
      return NextResponse.json({ error: "Name and mobile are required" }, { status: 400 });
    }

    // Check if customer exists
    let customer = db.prepare(
      "SELECT * FROM customers WHERE shop_id = ? AND mobile = ?"
    ).get(shopId, mobile) as any;

    if (customer) {
      db.prepare(`
        UPDATE customers SET name = ?, email = COALESCE(?, email), updated_at = datetime('now') WHERE id = ?
      `).run(name, email || null, customer.id);
      customer = db.prepare("SELECT * FROM customers WHERE id = ?").get(customer.id) as any;
    } else {
      const customerId = Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
      db.prepare(`
        INSERT INTO customers (id, shop_id, name, mobile, email)
        VALUES (?, ?, ?, ?, ?)
      `).run(customerId, shopId, name, mobile, email || "");

      const walletId = Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
      db.prepare(`
        INSERT INTO loyalty_wallets (id, shop_id, customer_id)
        VALUES (?, ?, ?)
      `).run(walletId, shopId, customerId);

      customer = db.prepare("SELECT * FROM customers WHERE id = ?").get(customerId) as any;
    }

    return NextResponse.json(customer);
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 });
  }
}
