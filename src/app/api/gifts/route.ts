import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// GET /api/gifts - List gifts
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const gifts = await db.prepare(
      "SELECT * FROM gifts WHERE shop_id = ? ORDER BY created_at DESC"
    ).all(shopId) as any[];

    return NextResponse.json(gifts);
  } catch (error) {
    console.error("Error fetching gifts:", error);
    return NextResponse.json({ error: "Failed to fetch gifts" }, { status: 500 });
  }
}

// POST /api/gifts - Create gift
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const body = await request.json();
    const { name, description, image_url, required_points, stock_quantity, is_active } = body;

    if (!name || required_points === undefined) {
      return NextResponse.json({ error: "Name and required_points are required" }, { status: 400 });
    }

    const giftId = Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    await db.prepare(`
      INSERT INTO gifts (id, shop_id, name, description, image_url, required_points, stock_quantity, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(giftId, shopId, name, description || "", image_url || "", Number(required_points), Number(stock_quantity) ?? -1, is_active !== undefined ? (is_active ? 1 : 0) : 1);

    const gift = await db.prepare("SELECT * FROM gifts WHERE id = ?").get(giftId) as any;
    return NextResponse.json(gift, { status: 201 });
  } catch (error) {
    console.error("Error creating gift:", error);
    return NextResponse.json({ error: "Failed to create gift" }, { status: 500 });
  }
}

// PUT /api/gifts?id=xxx - Update gift
export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const body = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Gift ID is required" }, { status: 400 });
    }

    const existing = await db.prepare("SELECT * FROM gifts WHERE id = ? AND shop_id = ?").get(id, shopId) as any;
    if (!existing) {
      return NextResponse.json({ error: "Gift not found" }, { status: 404 });
    }

    const { name, description, image_url, required_points, stock_quantity, is_active } = body;
    await db.prepare(`
      UPDATE gifts SET name = ?, description = ?, image_url = ?, required_points = ?, stock_quantity = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?
    `).run(name || existing.name, description ?? existing.description, image_url ?? existing.image_url, Number(required_points) ?? existing.required_points, Number(stock_quantity) ?? existing.stock_quantity, is_active ?? existing.is_active, id);

    const gift = await db.prepare("SELECT * FROM gifts WHERE id = ?").get(id) as any;
    return NextResponse.json(gift);
  } catch (error) {
    console.error("Error updating gift:", error);
    return NextResponse.json({ error: "Failed to update gift" }, { status: 500 });
  }
}

// DELETE /api/gifts?id=xxx - Delete gift
export async function DELETE(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shopId = (session?.user as any)?.shopId;
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Gift ID is required" }, { status: 400 });
    }

    const result = await db.prepare("DELETE FROM gifts WHERE id = ? AND shop_id = ?").run(id, shopId);
    if (result.changes === 0) {
      return NextResponse.json({ error: "Gift not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Gift deleted successfully" });
  } catch (error) {
    console.error("Error deleting gift:", error);
    return NextResponse.json({ error: "Failed to delete gift" }, { status: 500 });
  }
}
