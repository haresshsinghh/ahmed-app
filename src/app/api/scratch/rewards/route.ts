import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const shopId = (session?.user as any)?.shopId;
    const rewards = await db.prepare("SELECT * FROM scratch_card_rewards WHERE shop_id = ? ORDER BY created_at DESC").all(shopId) as any[];
    return NextResponse.json(rewards);
  } catch (error) {
    console.error("Error fetching rewards:", error);
    return NextResponse.json({ error: "Failed to fetch rewards" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const shopId = (session?.user as any)?.shopId;
    const body = await req.json();
    const { name, description, reward_type, reward_value, probability } = body;
    if (!name || !reward_type || probability === undefined) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const id = `reward_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db.prepare("INSERT INTO scratch_card_rewards (id, shop_id, name, description, reward_type, reward_value, probability) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(id, shopId, name, description || "", reward_type, String(reward_value), Number(probability));
    return NextResponse.json({ id, name });
  } catch (error) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const shopId = (session?.user as any)?.shopId;
    const body = await req.json();
    // id can come from the query string (?id=) or the request body
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id") || body.id;
    const { name, description, reward_type, reward_value, probability, is_active } = body;
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    const existing = await db.prepare("SELECT * FROM scratch_card_rewards WHERE id = ? AND shop_id = ?").get(id, shopId) as any;
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await db.prepare(`
      UPDATE scratch_card_rewards SET name = ?, description = ?, reward_type = ?, reward_value = ?, probability = ?, is_active = ? WHERE id = ?
    `).run(name ?? existing.name, description ?? existing.description, reward_type ?? existing.reward_type, reward_value ?? existing.reward_value, Number(probability ?? existing.probability), is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active, id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const shopId = (session?.user as any)?.shopId;
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await db.prepare("DELETE FROM scratch_card_rewards WHERE id = ? AND shop_id = ?").run(id, shopId);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
