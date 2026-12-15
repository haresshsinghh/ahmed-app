import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

// Referral program: a customer refers a friend by the friend's mobile number.
// The referrer earns a one-time point reward when the referred friend makes
// their first transaction at this shop. The client toggles the program and
// sets the reward amount in Settings.

async function getWalletAndCustomer(shopId: string, mobile: string) {
  const customer = await db
    .prepare("SELECT * FROM customers WHERE shop_id = ? AND mobile = ?")
    .get(shopId, mobile) as any;
  if (!customer) return { customer: null, wallet: null };
  const wallet = await db
    .prepare("SELECT * FROM loyalty_wallets WHERE customer_id = ?")
    .get(customer.id) as any;
  return { customer, wallet };
}

async function ensureWallet(shopId: string, customerId: string) {
  let wallet = await db
    .prepare("SELECT * FROM loyalty_wallets WHERE customer_id = ?")
    .get(customerId) as any;
  if (!wallet) {
    const walletId = uuidv4();
    await db
      .prepare("INSERT INTO loyalty_wallets (id, shop_id, customer_id) VALUES (?, ?, ?)")
      .run(walletId, shopId, customerId);
    wallet = await db
      .prepare("SELECT * FROM loyalty_wallets WHERE id = ?")
      .get(walletId) as any;
  }
  return wallet;
}

// GET /api/referrals - list referrals for the current shop
export async function GET(request: Request) {
  const session = await auth();
  const shopId = (session?.user as any)?.shopId;
  if (!session?.user || !shopId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const referrals = await db
      .prepare(
        `SELECT r.*, c.name AS referrer_name, c.mobile AS referrer_mobile,
           r2.name AS referred_name
         FROM referrals r
         JOIN customers c ON c.id = r.referrer_customer_id
         LEFT JOIN customers r2 ON r2.id = r.referred_customer_id
         WHERE r.shop_id = ?
         ORDER BY r.created_at DESC LIMIT 200`
      )
      .all(shopId) as any[];
    return NextResponse.json(referrals);
  } catch (error) {
    console.error("Error listing referrals:", error);
    return NextResponse.json({ error: "Failed to list referrals" }, { status: 500 });
  }
}

// POST /api/referrals - record a referral (referrer refers a friend)
// body: { referrer_mobile, referred_mobile }
export async function POST(request: Request) {
  try {
    const session = await auth();
    const shopId = (session?.user as any)?.shopId;
    if (!session?.user || !shopId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { referrer_mobile, referred_mobile } = body;
    if (!referrer_mobile || !referred_mobile) {
      return NextResponse.json({ error: "referrer_mobile and referred_mobile are required" }, { status: 400 });
    }
    if (String(referrer_mobile) === String(referred_mobile)) {
      return NextResponse.json({ error: "Referrer and friend must be different" }, { status: 400 });
    }

    const config = await db
      .prepare("SELECT * FROM points_configurations WHERE shop_id = ?")
      .get(shopId) as any;
    if (!config?.referral_enabled) {
      return NextResponse.json({ error: "Referral program is not enabled for this business" }, { status: 403 });
    }
    const rewardPoints = Number(config.referral_points) || 0;

    // Resolve referrer customer first (dedupe needs the referrer's id)
    const { customer: referrer, wallet: referrerWallet } = await getWalletAndCustomer(shopId, String(referrer_mobile));
    if (!referrer) {
      return NextResponse.json({ error: "Referrer is not a registered customer here" }, { status: 404 });
    }

    // Dedupe: same referrer can only earn once per friend's number
    const dup = await db
      .prepare(
        "SELECT id FROM referrals WHERE shop_id = ? AND referrer_customer_id = ? AND referred_mobile = ?"
      )
      .get(shopId, referrer.id, String(referred_mobile));
    if (dup) {
      return NextResponse.json({ error: "You have already referred this friend" }, { status: 409 });
    }

    // Resolve referred friend (register them so the program is visible later)
    let { customer: friend } = await getWalletAndCustomer(shopId, String(referred_mobile));
    if (!friend) {
      const friendId = uuidv4();
      await db
        .prepare("INSERT INTO customers (id, shop_id, name, mobile) VALUES (?, ?, ?, ?)")
        .run(friendId, shopId, "Referred Customer", String(referred_mobile));
      friend = await db
        .prepare("SELECT * FROM customers WHERE id = ?")
        .get(friendId) as any;
      await ensureWallet(shopId, friendId);
    }

    // Record the referral + award the reward to the referrer's wallet
    const referralId = uuidv4();
    await db
      .prepare(
        `INSERT INTO referrals (id, shop_id, referrer_customer_id, referred_customer_id, referred_mobile, status, reward_points)
         VALUES (?, ?, ?, ?, ?, 'rewarded', ?)`
      )
      .run(referralId, shopId, referrer.id, friend!.id, String(referred_mobile), rewardPoints);

    if (rewardPoints > 0) {
      const wallet = referrerWallet || (await ensureWallet(shopId, referrer.id));
      await db
        .prepare(
          `UPDATE loyalty_wallets SET total_earned_points = total_earned_points + ?, available_points = available_points + ?, updated_at = datetime('now') WHERE id = ?`
        )
        .run(rewardPoints, rewardPoints, wallet.id);

      const pointTxId = uuidv4();
      await db
        .prepare(
          `INSERT INTO loyalty_point_transactions (id, shop_id, customer_id, wallet_id, transaction_type, points, reference_id, reference_type, notes, created_by)
           VALUES (?, ?, ?, ?, 'referral', ?, ?, 'referral_reward', ?, ?)`
        )
        .run(pointTxId, shopId, referrer.id, wallet.id, rewardPoints, referralId, "Referral reward", (session?.user as any)?.id);
    }

    const auditId = uuidv4();
    await db
      .prepare(
        "INSERT INTO audit_logs (id, shop_id, admin_id, action, entity_type, entity_id, new_values) VALUES (?, ?, ?, 'create_referral', 'referral', ?, ?)"
      )
      .run(auditId, shopId, (session?.user as any)?.id, referralId, JSON.stringify({ referrer_mobile, referred_mobile, rewardPoints }));

    return NextResponse.json({
      message: "Referral recorded",
      rewardPoints,
      referrer: referrer.name,
      friend: friend!.name,
    });
  } catch (error) {
    console.error("Error creating referral:", error);
    return NextResponse.json({ error: "Failed to create referral" }, { status: 500 });
  }
}
