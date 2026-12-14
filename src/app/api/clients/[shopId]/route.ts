import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

function assertSuperAdmin(session: any): boolean {
  return session?.user?.role === "super_admin";
}

// PATCH /api/clients/[shopId] - Update a client business (super_admin only)
// Accepts any subset of: name, address, phone, logo_url, primary_color,
// secondary_color, accent_color, is_active, points_per_rupee, min_amount_for_points,
// points_enabled
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ shopId: string }> }
) {
  try {
    const session = await auth();
    if (!assertSuperAdmin(session)) {
      return NextResponse.json({ error: "Super admin access required" }, { status: 403 });
    }

    const { shopId } = await params;
    const body = await request.json();

    const shop = await db.prepare("SELECT * FROM shops WHERE id = ?").get(shopId) as any;
    if (!shop) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    const fields: Record<string, any> = {};
    for (const key of [
      "name", "address", "phone", "logo_url",
      "primary_color", "secondary_color", "accent_color", "is_active",
    ] as const) {
      if (body[key] !== undefined) fields[key] = body[key];
    }

    if (Object.keys(fields).length > 0) {
      const cols = Object.keys(fields);
      const setSql = cols.map((c) => `${c} = ?`).join(", ");
      await db.prepare(
        `UPDATE shops SET ${setSql}, updated_at = now() WHERE id = ?`
      ).run(...cols.map((c) => fields[c]), shopId);
    }

    // Optional points configuration override
    if (
      body.points_per_rupee !== undefined ||
      body.min_amount_for_points !== undefined ||
      body.points_enabled !== undefined
    ) {
      const config = await db.prepare("SELECT * FROM points_configurations WHERE shop_id = ?").get(shopId) as any;
      if (config) {
        await db.prepare(`
          UPDATE points_configurations SET
            points_per_rupee = ?,
            min_amount_for_points = ?,
            is_enabled = ?,
            updated_at = now()
          WHERE id = ?
        `).run(
          body.points_per_rupee ?? config.points_per_rupee,
          body.min_amount_for_points ?? config.min_amount_for_points,
          body.points_enabled ?? !!config.is_enabled,
          config.id
        );
      } else {
        await db.prepare(
          "INSERT INTO points_configurations (id, shop_id, points_per_rupee, min_amount_for_points, rounding_rule, is_enabled) VALUES (?, ?, ?, ?, 'floor', ?)"
        ).run(
          uuidv4(),
          shopId,
          body.points_per_rupee ?? 1,
          body.min_amount_for_points ?? 0,
          body.points_enabled !== false ? 1 : 0
        );
      }
    }

    const updated = await db.prepare("SELECT * FROM shops WHERE id = ?").get(shopId) as any;

    const auditId = uuidv4();
    await db.prepare(
      "INSERT INTO audit_logs (id, shop_id, admin_id, action, entity_type, entity_id, new_values) VALUES (?, ?, ?, 'update_client', 'shop', ?, ?)"
    ).run(auditId, shopId, (session?.user as any)?.id, shopId, JSON.stringify(body));

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating client:", error);
    return NextResponse.json({ error: "Failed to update client" }, { status: 500 });
  }
}
