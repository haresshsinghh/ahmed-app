import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// GET /api/config/points - Get points configuration
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    let config = await db.prepare(
      "SELECT * FROM points_configurations WHERE shop_id = ?"
    ).get(shopId) as any;

    if (!config) {
      const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
      await db.prepare(`
        INSERT INTO points_configurations (id, shop_id, points_per_rupee, min_amount_for_points, rounding_rule, is_enabled)
        VALUES (?, ?, 1, 0, 'floor', 1)
      `).run(id, shopId);
      config = await db.prepare("SELECT * FROM points_configurations WHERE id = ?").get(id) as any;
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error("Error fetching config:", error);
    return NextResponse.json({ error: "Failed to fetch config" }, { status: 500 });
  }
}

// POST /api/config/points - Update points configuration
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const body = await request.json();
    const {
      points_per_rupee,
      min_amount_for_points,
      rounding_rule,
      is_enabled,
      silver_min_spend,
      gold_min_spend,
      silver_bonus_percent,
      gold_bonus_percent,
      whatsapp_enabled,
      low_points_threshold,
      referral_enabled,
      referral_points,
    } = body;

    const existing = await db.prepare(
      "SELECT * FROM points_configurations WHERE shop_id = ?"
    ).get(shopId) as any;

    if (existing) {
      await db.prepare(`
        UPDATE points_configurations SET
          points_per_rupee = ?, min_amount_for_points = ?, rounding_rule = ?, is_enabled = ?,
          silver_min_spend = ?, gold_min_spend = ?, silver_bonus_percent = ?, gold_bonus_percent = ?,
          whatsapp_enabled = ?, low_points_threshold = ?, referral_enabled = ?, referral_points = ?,
          updated_at = datetime('now')
        WHERE shop_id = ?
      `).run(
        points_per_rupee ?? existing.points_per_rupee,
        min_amount_for_points ?? existing.min_amount_for_points,
        rounding_rule ?? existing.rounding_rule,
        is_enabled ?? existing.is_enabled,
        silver_min_spend ?? existing.silver_min_spend ?? 5000,
        gold_min_spend ?? existing.gold_min_spend ?? 20000,
        silver_bonus_percent ?? existing.silver_bonus_percent ?? 10,
        gold_bonus_percent ?? existing.gold_bonus_percent ?? 20,
        whatsapp_enabled === undefined ? (existing.whatsapp_enabled ?? 1) : (whatsapp_enabled ? 1 : 0),
        low_points_threshold ?? existing.low_points_threshold ?? 50,
        referral_enabled === undefined ? (existing.referral_enabled ?? 1) : (referral_enabled ? 1 : 0),
        referral_points ?? existing.referral_points ?? 100,
        shopId
      );
    } else {
      const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
      await db.prepare(`
        INSERT INTO points_configurations (
          id, shop_id, points_per_rupee, min_amount_for_points, rounding_rule, is_enabled,
          silver_min_spend, gold_min_spend, silver_bonus_percent, gold_bonus_percent,
          whatsapp_enabled, low_points_threshold, referral_enabled, referral_points
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, shopId,
        points_per_rupee || 1,
        min_amount_for_points || 0,
        rounding_rule || 'floor',
        is_enabled !== false ? 1 : 0,
        silver_min_spend || 5000,
        gold_min_spend || 20000,
        silver_bonus_percent ?? 10,
        gold_bonus_percent ?? 20,
        whatsapp_enabled === undefined ? 1 : (whatsapp_enabled ? 1 : 0),
        low_points_threshold ?? 50,
        referral_enabled === undefined ? 1 : (referral_enabled ? 1 : 0),
        referral_points ?? 100
      );
    }

    const config = await db.prepare("SELECT * FROM points_configurations WHERE shop_id = ?").get(shopId) as any;

    const auditId = Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    const configId = existing ? existing.id : "new";
    await db.prepare(`
      INSERT INTO audit_logs (id, shop_id, admin_id, action, entity_type, entity_id, new_values)
      VALUES (?, ?, ?, 'update_points_config', 'points_configuration', ?, ?)
    `).run(auditId, shopId, (session?.user as any)?.id, configId, JSON.stringify(body));

    return NextResponse.json(config);
  } catch (error) {
    console.error("Error updating config:", error);
    return NextResponse.json({ error: "Failed to update config" }, { status: 500 });
  }
}
