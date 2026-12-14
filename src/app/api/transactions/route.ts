import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

// POST /api/transactions - Create repair transaction
export async function POST(request: Request) {
  try {
    const session = await auth();
    const shopId = (session?.user as any)?.shopId;
    if (!session?.user || !shopId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { customer_mobile, customer_name, mobile_brand, mobile_model, repair_description, repair_charges, discount = 0, payment_mode } = body;

    if (!customer_mobile || !customer_name || !repair_charges) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const finalAmount = Math.max(0, Number(repair_charges) - Number(discount));

    let customer = await db.prepare(
      "SELECT * FROM customers WHERE shop_id = ? AND mobile = ?"
    ).get(shopId, customer_mobile) as any;

    if (!customer) {
      const customerId = uuidv4();
      await db.prepare(`
        INSERT INTO customers (id, shop_id, name, mobile)
        VALUES (?, ?, ?, ?)
      `).run(customerId, shopId, customer_name, customer_mobile);
      customer = await db.prepare("SELECT * FROM customers WHERE id = ?").get(customerId) as any;

      const walletId = uuidv4();
      await db.prepare(`
        INSERT INTO loyalty_wallets (id, shop_id, customer_id)
        VALUES (?, ?, ?)
      `).run(walletId, shopId, customerId);
    }

    await db.prepare(`
      UPDATE customers SET total_repairs = total_repairs + 1, total_spent = total_spent + ?, updated_at = datetime('now') WHERE id = ?
    `).run(finalAmount, customer.id);

    const invoiceNumber = `QF-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    const transactionId = uuidv4();
    await db.prepare(`
      INSERT INTO repair_transactions (id, shop_id, customer_id, invoice_number, mobile_brand, mobile_model, repair_description, repair_charges, discount, final_amount, payment_mode)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(transactionId, shopId, customer.id, invoiceNumber, mobile_brand || "", mobile_model || "", repair_description || "", Number(repair_charges), Number(discount), finalAmount, payment_mode || "cash");

    const config = await db.prepare(
      "SELECT * FROM points_configurations WHERE shop_id = ?"
    ).get(shopId) as any;

    let pointsEarned = 0;

    if (config && config.is_enabled && finalAmount >= config.min_amount_for_points) {
      const rawPoints = finalAmount * config.points_per_rupee;
      switch (config.rounding_rule) {
        case "ceil":
          pointsEarned = Math.ceil(rawPoints);
          break;
        case "round":
          pointsEarned = Math.round(rawPoints);
          break;
        case "floor":
        default:
          pointsEarned = Math.floor(rawPoints);
      }

      if (pointsEarned > 0) {
        const wallet = await db.prepare(
          "SELECT * FROM loyalty_wallets WHERE shop_id = ? AND customer_id = ?"
        ).get(shopId, customer.id) as any;

        if (wallet) {
          await db.prepare(`
            UPDATE loyalty_wallets SET total_earned_points = total_earned_points + ?, available_points = available_points + ?, updated_at = datetime('now') WHERE id = ?
          `).run(pointsEarned, pointsEarned, wallet.id);

          const pointTxId = uuidv4();
          await db.prepare(`
            INSERT INTO loyalty_point_transactions (id, shop_id, customer_id, wallet_id, transaction_type, points, reference_id, reference_type, notes, created_by)
            VALUES (?, ?, ?, ?, 'earned', ?, ?, 'repair_transaction', ?, ?)
          `).run(pointTxId, shopId, customer.id, wallet.id, pointsEarned, transactionId, "Points earned from repair transaction", (session?.user as any)?.id);
        }
      }
    }

    const scratchCardId = uuidv4();
    const uniqueCode = `SC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    const rewards = await db.prepare(
      "SELECT * FROM scratch_card_rewards WHERE shop_id = ? AND is_active = 1 ORDER BY probability"
    ).all(shopId) as any[];

    let rewardType = "points";
    let rewardValue = "0";

    if (rewards.length > 0) {
      const random = Math.random() * 100;
      let cumulative = 0;
      let selectedReward = rewards[0];
      for (const reward of rewards) {
        cumulative += reward.probability;
        if (random <= cumulative) {
          selectedReward = reward;
          break;
        }
      }
      rewardType = selectedReward.reward_type;
      rewardValue = selectedReward.reward_value;
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await db.prepare(`
      INSERT INTO scratch_cards (id, shop_id, customer_id, transaction_id, unique_code, reward_type, reward_value, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(scratchCardId, shopId, customer.id, transactionId, uniqueCode, rewardType, rewardValue, expiresAt.toISOString().split('T')[0]);

    const auditId = uuidv4();
    await db.prepare(`
      INSERT INTO audit_logs (id, shop_id, admin_id, action, entity_type, entity_id, new_values)
      VALUES (?, ?, ?, 'create_transaction', 'repair_transaction', ?, ?)
    `).run(auditId, shopId, (session?.user as any)?.id, transactionId, JSON.stringify({ invoiceNumber, finalAmount, pointsEarned }));

    const transaction = await db.prepare("SELECT * FROM repair_transactions WHERE id = ?").get(transactionId) as any;
    const scratchCard = await db.prepare("SELECT unique_code FROM scratch_cards WHERE transaction_id = ?").get(transactionId) as any;

    return NextResponse.json({
      transaction,
      pointsEarned,
      customer,
      scratch_card_code: scratchCard?.unique_code,
    });
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 });
  }
}

// GET /api/transactions - List transactions
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any).shopId;
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get("customer_id");

    let query = `
      SELECT t.*, c.name as customer_name, c.mobile as customer_mobile
      FROM repair_transactions t
      JOIN customers c ON t.customer_id = c.id
      WHERE t.shop_id = ?
    `;
    const params: any[] = [shopId];

    if (customerId) {
      query += " AND t.customer_id = ?";
      params.push(customerId);
    }

    query += " ORDER BY t.transaction_date DESC LIMIT 100";
    const transactions = await db.prepare(query).all(...params) as any[];
    return NextResponse.json(transactions);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 });
  }
}
