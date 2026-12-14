import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeMobile } from "@/lib/utils";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

function assertSuperAdmin(session: any): boolean {
  return session?.user?.role === "super_admin";
}

// GET /api/clients - List all client businesses (super_admin only)
export async function GET() {
  try {
    const session = await auth();
    if (!assertSuperAdmin(session)) {
      return NextResponse.json({ error: "Super admin access required" }, { status: 403 });
    }

    const shops = await db.prepare("SELECT * FROM shops ORDER BY created_at DESC").all() as any[];

    const clients = await Promise.all(
      shops.map(async (shop) => {
        const admins = await db.prepare(
          "SELECT id, name, mobile, role, is_active FROM admin_users WHERE shop_id = ? ORDER BY created_at"
        ).all(shop.id) as any[];
        const points = await db.prepare(
          "SELECT points_per_rupee, min_amount_for_points, is_enabled FROM points_configurations WHERE shop_id = ?"
        ).get(shop.id) as any;
        const customerCount = (
          await db.prepare("SELECT COUNT(*) AS c FROM customers WHERE shop_id = ?").get(shop.id)
        ) as any;
        const txnStats = (
          await db.prepare(
            "SELECT COUNT(*) AS c, COALESCE(SUM(final_amount), 0) AS rev FROM repair_transactions WHERE shop_id = ?"
          ).get(shop.id)
        ) as any;

        return {
          shop,
          admins,
          points: points || null,
          customer_count: customerCount?.c || 0,
          total_transactions: txnStats?.c || 0,
          total_revenue: txnStats?.rev || 0,
        };
      })
    );

    return NextResponse.json({ clients });
  } catch (error) {
    console.error("Error listing clients:", error);
    return NextResponse.json({ error: "Failed to list clients" }, { status: 500 });
  }
}

// POST /api/clients - Create a new client business + its admin (super_admin only)
// body: { shopName, address?, phone?, adminName, adminMobile, adminPassword,
//         primary_color?, secondary_color?, points_per_rupee?, min_amount_for_points? }
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!assertSuperAdmin(session)) {
      return NextResponse.json({ error: "Super admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const {
      shopName,
      address,
      phone,
      adminName,
      adminMobile,
      adminPassword,
      primary_color,
      secondary_color,
      points_per_rupee,
      min_amount_for_points,
    } = body;

    if (!shopName || !adminName || !adminMobile || !adminPassword) {
      return NextResponse.json({ error: "shopName, adminName, adminMobile and adminPassword are required" }, { status: 400 });
    }

    const normalizedMobile = normalizeMobile(String(adminMobile));
    const existing = await db.prepare("SELECT id FROM admin_users WHERE mobile = ?").get(normalizedMobile);
    if (existing) {
      return NextResponse.json({ error: "An admin account with this mobile already exists" }, { status: 409 });
    }

    const shopId = uuidv4();
    const adminId = uuidv4();
    const configId = uuidv4();

    await db.exec("BEGIN TRANSACTION");
    try {
      await db.prepare(
        "INSERT INTO shops (id, name, address, phone, logo_url, primary_color, secondary_color, accent_color, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)"
      ).run(
        shopId,
        shopName,
        address || "",
        phone || "",
        "",
        primary_color || "#7c3aed",
        secondary_color || "#3b82f6",
        "#a855f7"
      );

      // password hash — bcrypt via node (same as register route)
      const passwordHash = bcrypt.hashSync(String(adminPassword), 10);

      await db.prepare(
        "INSERT INTO admin_users (id, shop_id, mobile, password_hash, name, role, is_active) VALUES (?, ?, ?, ?, ?, 'shop_admin', 1)"
      ).run(adminId, shopId, normalizedMobile, passwordHash, adminName);

      await db.prepare(
        "INSERT INTO points_configurations (id, shop_id, points_per_rupee, min_amount_for_points, rounding_rule, is_enabled) VALUES (?, ?, ?, ?, 'floor', 1)"
      ).run(configId, shopId, points_per_rupee ?? 1, min_amount_for_points ?? 0);

      const auditId = uuidv4();
      await db.prepare(
        "INSERT INTO audit_logs (id, shop_id, admin_id, action, entity_type, entity_id, new_values) VALUES (?, ?, ?, 'create_client', 'shop', ?, ?)"
      ).run(auditId, shopId, (session?.user as any)?.id, shopId, JSON.stringify({ shopName, adminName, adminMobile: normalizedMobile }));

      await db.exec("COMMIT");
    } catch (e) {
      await db.exec("ROLLBACK");
      throw e;
    }

    return NextResponse.json(
      {
        message: "Client business created",
        shop: { id: shopId, name: shopName },
        admin: { name: adminName, mobile: normalizedMobile, password: String(adminPassword) },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating client:", error);
    return NextResponse.json({ error: "Failed to create client" }, { status: 500 });
  }
}
