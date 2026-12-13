import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { shopName, address, phone, email, adminName, adminEmail, adminPassword } = body;

    if (!shopName || !adminName || !adminEmail || !adminPassword) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const shopId = uuidv4();
    const passwordHash = bcrypt.hashSync(adminPassword, 10);

    db.exec('BEGIN TRANSACTION');
    try {
      // Create shop
      db.prepare(`
        INSERT INTO shops (id, name, address, phone, email)
        VALUES (?, ?, ?, ?, ?)
      `).run(shopId, shopName, address || "", phone || "", email || "");

      // Create admin
      const adminId = uuidv4();
      db.prepare(`
        INSERT INTO admin_users (id, shop_id, email, password_hash, name, role, phone)
        VALUES (?, ?, ?, ?, ?, 'shop_admin', ?)
      `).run(adminId, shopId, adminEmail, passwordHash, adminName, phone || "");

      // Create points configuration
      const configId = uuidv4();
      db.prepare(`
        INSERT INTO points_configurations (id, shop_id, points_per_rupee, min_amount_for_points, rounding_rule, is_enabled)
        VALUES (?, ?, 1, 0, 'floor', 1)
      `).run(configId, shopId);

      db.exec('COMMIT');

      return NextResponse.json(
        { message: "Registration successful", shopId },
        { status: 201 }
      );
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Registration failed. Email may already be in use." },
      { status: 500 }
    );
  }
}
