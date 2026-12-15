import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { levelForSpend, levelBonusPercent, LEVEL_LABEL, nextLevelInfo } from "@/lib/levels";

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
    "SELECT c.id, c.name, c.mobile, c.shop_id, c.total_spent, c.created_at, s.name as shop_name, s.primary_color, s.secondary_color, s.accent_color, s.phone as shop_phone, s.logo_url, s.address as shop_address " +
    "FROM customers c LEFT JOIN shops s ON c.shop_id = s.id WHERE c.mobile = ?"
  ).get(mobile) as any;

  if (!customer) {
    return NextResponse.json({ exists: false, message: "Not registered" }, { status: 200 });
  }

  const wallet = await db.prepare("SELECT * FROM loyalty_wallets WHERE customer_id = ?").get((customer as any).id);
  const config = await db.prepare("SELECT * FROM points_configurations WHERE shop_id = ?").get(customer.shop_id) as any;

  // Loyalty level + referral settings for the customer-facing pages
  const level = levelForSpend(Number(customer.total_spent) || 0, config);
  const nextInfo = nextLevelInfo(Number(customer.total_spent) || 0, level, config);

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
    level: {
      code: level,
      label: LEVEL_LABEL[level],
      bonus_percent: levelBonusPercent(level, config),
      total_spent: Number(customer.total_spent) || 0,
      next: nextInfo || null,
    },
    referral: {
      enabled: !!config?.referral_enabled,
      points: Number(config?.referral_points) || 0,
    },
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
