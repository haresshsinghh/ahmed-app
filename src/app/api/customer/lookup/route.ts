import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/customer/lookup?mobile=... - Public customer lookup (used by customer pages)
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mobile = searchParams.get("mobile");
  if (!mobile) {
    return NextResponse.json({ error: "Mobile number required" }, { status: 400 });
  }
  return lookupByMobile(mobile);
}

async function lookupByMobile(mobile: string) {
  const customer = await db.prepare(
    "SELECT c.id, c.name, c.mobile, c.shop_id, c.created_at, s.name as shop_name, s.primary_color, s.secondary_color, s.accent_color, s.phone as shop_phone, s.logo_url, s.address as shop_address " +
    "FROM customers c LEFT JOIN shops s ON c.shop_id = s.id WHERE c.mobile = ?"
  ).get(mobile) as any;

  if (!customer) {
    return NextResponse.json({ exists: false, message: "Not registered" }, { status: 200 });
  }

  const wallet = await db.prepare("SELECT * FROM loyalty_wallets WHERE customer_id = ?").get((customer as any).id);

  const { shop_name, shop_phone, shop_address, ...customerOnly } = customer as any;

  return NextResponse.json({
    exists: true,
    customer: customerOnly,
    shop: {
      name: shop_name || "Guppshup Loyalty",
      primary_color: customer.primary_color || "",
      secondary_color: customer.secondary_color || "",
      accent_color: customer.accent_color || "",
      phone: shop_phone || "",
      logo_url: customer.logo_url || "",
      address: shop_address || "",
    },
    wallet: wallet || null,
  });
}

// POST /api/customer/lookup - No auth required (public customer lookup)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { mobile } = body;

    if (!mobile) {
      return NextResponse.json({ error: "Mobile number required" }, { status: 400 });
    }

    return await lookupByMobile(mobile);
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
