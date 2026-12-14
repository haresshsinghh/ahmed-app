import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// GET /api/shop - Get the current admin's shop profile + branding
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    if (!shopId) {
      return NextResponse.json({ error: "No shop associated with this account" }, { status: 400 });
    }

    const shop = await db.prepare("SELECT * FROM shops WHERE id = ?").get(shopId) as any;
    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    return NextResponse.json(shop);
  } catch (error) {
    console.error("Error fetching shop:", error);
    return NextResponse.json({ error: "Failed to fetch shop" }, { status: 500 });
  }
}

// POST /api/shop - Update the current admin's shop profile + branding
// Accepts: name, address, phone, logo_url, primary_color, secondary_color, accent_color
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    if (!shopId) {
      return NextResponse.json({ error: "No shop associated with this account" }, { status: 400 });
    }

    const body = await request.json();
    const {
      name,
      address,
      phone,
      logo_url,
      primary_color,
      secondary_color,
      accent_color,
    } = body;

    const shop = await db.prepare("SELECT * FROM shops WHERE id = ?").get(shopId) as any;
    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    await db.prepare(`
      UPDATE shops SET
        name = ?,
        address = ?,
        phone = ?,
        logo_url = ?,
        primary_color = ?,
        secondary_color = ?,
        accent_color = ?,
        updated_at = now()
      WHERE id = ?
    `).run(
      name ?? shop.name,
      address ?? shop.address,
      phone ?? shop.phone,
      logo_url ?? shop.logo_url,
      primary_color ?? shop.primary_color,
      secondary_color ?? shop.secondary_color,
      accent_color ?? shop.accent_color,
      shopId
    );

    const updated = await db.prepare("SELECT * FROM shops WHERE id = ?").get(shopId) as any;

    const auditId = Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    await db.prepare(`
      INSERT INTO audit_logs (id, shop_id, admin_id, action, entity_type, entity_id, new_values)
      VALUES (?, ?, ?, 'update_shop', 'shop', ?, ?)
    `).run(auditId, shopId, (session?.user as any)?.id, shopId, JSON.stringify(body));

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating shop:", error);
    return NextResponse.json({ error: "Failed to update shop" }, { status: 500 });
  }
}
