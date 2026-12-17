import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

// GET /api/scratch - Admin: recent scratch cards for the shop
//   ?customerId=xxx  -> that customer's cards (narrower view)
//   (no param)       -> shop-wide recent cards, with customer name
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get("customerId");

    const base = `
      SELECT sc.*, c.name as customer_name, c.mobile as customer_mobile
      FROM scratch_cards sc
      LEFT JOIN customers c ON c.id = sc.customer_id
      WHERE sc.shop_id = ?
    `;

    const rows = customerId
      ? await db.prepare(`${base} AND sc.customer_id = ? ORDER BY sc.created_at DESC LIMIT 50`).all(shopId, customerId)
      : await db.prepare(`${base} ORDER BY sc.created_at DESC LIMIT 50`).all(shopId) as any[];

    const safeCards = (rows as any[]).map(card => ({
      id: card.id,
      unique_code: card.unique_code,
      customer_name: card.customer_name || "Unknown",
      customer_mobile: card.customer_mobile || "",
      customer_id: card.customer_id,
      is_scratched: !!card.is_scratched,
      scratched_at: card.scratched_at,
      is_expired: !!card.is_expired,
      expires_at: card.expires_at,
      reward_type: card.is_scratched ? card.reward_type : undefined,
      reward_value: card.is_scratched ? card.reward_value : undefined,
      reward_revealed: !!card.is_scratched,
      created_at: card.created_at,
    }));

    return NextResponse.json(safeCards);
  } catch (error) {
    console.error("Error fetching scratch cards:", error);
    return NextResponse.json({ error: "Failed to fetch scratch cards" }, { status: 500 });
  }
}

// POST /api/scratch - Scratch a card
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const body = await request.json();
    const { cardId } = body;

    if (!cardId) {
      return NextResponse.json({ error: "cardId is required" }, { status: 400 });
    }

    const card = await db.prepare(
      "SELECT * FROM scratch_cards WHERE id = ? AND shop_id = ?"
    ).get(cardId, shopId) as any;

    if (!card) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 });
    }

    if (card.is_scratched) {
      return NextResponse.json({
        id: card.id,
        unique_code: card.unique_code,
        is_scratched: true,
        reward_type: card.reward_type,
        reward_value: card.reward_value,
        scratched_at: card.scratched_at,
        message: "Card already scratched",
      });
    }

    if (card.is_expired) {
      return NextResponse.json({ error: "Card has expired" }, { status: 400 });
    }

    await db.prepare(`
      UPDATE scratch_cards SET is_scratched = 1, scratched_at = datetime('now') WHERE id = ?
    `).run(cardId);

    if (card.reward_type === "points") {
      const pointsValue = parseInt(card.reward_value) || 0;
      if (pointsValue > 0) {
        const wallet = await db.prepare(
          "SELECT * FROM loyalty_wallets WHERE shop_id = ? AND customer_id = ?"
        ).get(shopId, card.customer_id) as any;

        if (wallet) {
          await db.prepare(`
            UPDATE loyalty_wallets SET scratch_bonus_points = scratch_bonus_points + ?, available_points = available_points + ?, updated_at = datetime('now') WHERE id = ?
          `).run(pointsValue, pointsValue, wallet.id);

          const pointTxId = uuidv4();
          await db.prepare(`
            INSERT INTO loyalty_point_transactions (id, shop_id, customer_id, wallet_id, transaction_type, points, reference_id, reference_type, notes, created_by)
            VALUES (?, ?, ?, ?, 'scratch_bonus', ?, ?, 'scratch_card', 'Scratch card bonus points', ?)
          `).run(pointTxId, shopId, card.customer_id, wallet.id, pointsValue, card.id, (session?.user as any)?.id);
        }
      }
    }

    const auditId = uuidv4();
    await db.prepare(`
      INSERT INTO audit_logs (id, shop_id, admin_id, action, entity_type, entity_id, new_values)
      VALUES (?, ?, ?, 'scratch_card', 'scratch_card', ?, ?)
    `).run(auditId, shopId, (session?.user as any)?.id, card.id, JSON.stringify({ reward_type: card.reward_type, reward_value: card.reward_value }));

    return NextResponse.json({
      id: card.id,
      unique_code: card.unique_code,
      is_scratched: true,
      scratched_at: new Date().toISOString(),
      reward_type: card.reward_type,
      reward_value: card.reward_type === "points" ? `${card.reward_value} points` : `Reward: ${card.reward_value}`,
    });
  } catch (error) {
    console.error("Error scratching card:", error);
    return NextResponse.json({ error: "Failed to scratch card" }, { status: 500 });
  }
}
