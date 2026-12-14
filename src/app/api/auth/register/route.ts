import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizeMobile } from "@/lib/utils";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { shopName, address, phone, adminName, adminMobile, adminPassword } = body;

    if (!shopName || !adminName || !adminMobile || !adminPassword) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const shopId = uuidv4();
    const passwordHash = bcrypt.hashSync(adminPassword, 10);
    const normalizedMobile = normalizeMobile(String(adminMobile));

    await db.exec('BEGIN TRANSACTION');
    try {
      // Create shop
      await db.prepare(`
        INSERT INTO shops (id, name, address, phone)
        VALUES (?, ?, ?, ?)
      `).run(shopId, shopName, address || "", phone || "");

      // Create admin
      const adminId = uuidv4();
      await db.prepare(`
        INSERT INTO admin_users (id, shop_id, mobile, password_hash, name, role)
        VALUES (?, ?, ?, ?, ?, 'shop_admin')
      `).run(adminId, shopId, normalizedMobile, passwordHash, adminName);

      // Create points configuration
      const configId = uuidv4();
      await db.prepare(`
        INSERT INTO points_configurations (id, shop_id, points_per_rupee, min_amount_for_points, rounding_rule, is_enabled)
        VALUES (?, ?, 1, 0, 'floor', 1)
      `).run(configId, shopId);

      await db.exec('COMMIT');

      return NextResponse.json(
        { message: "Registration successful", shopId },
        { status: 201 }
      );
    } catch (error) {
      await db.exec('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Registration failed. Mobile number may already be in use." },
      { status: 500 }
    );
  }
}
