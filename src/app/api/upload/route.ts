import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { mkdirSync, writeFileSync } from "fs";
import path from "path";

const MAX_SIZE = 2.5 * 1024 * 1024; // 2.5 MB
const ALLOWED: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

// POST /api/upload — upload the current admin's shop logo (FormData: "file")
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = session.user as any;
    // Only shop admins manage their own shop's branding
    if (user.role !== "shop_admin" || !user.shopId) {
      return NextResponse.json({ error: "Shop admin logo upload only" }, { status: 403 });
    }
    const shopId: string = user.shopId;

    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "File missing" }, { status: 400 });
    }

    const blob = file as unknown as Blob;
    const ext = ALLOWED[blob.type];
    if (!ext) {
      return NextResponse.json({
        error: "Sirf PNG, JPG, WEBP ya GIF upload karein",
      }, { status: 400 });
    }
    if (blob.size > MAX_SIZE) {
      return NextResponse.json({ error: "Logo 2.5 MB se chhota hona chahiye" }, { status: 400 });
    }

    const buffer = Buffer.from(await blob.arrayBuffer());
    const filename = `${shopId}-${Date.now()}.${ext}`;
    const dir = path.join(process.cwd(), "public", "uploads");
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, filename), buffer);

    const url = `/uploads/${filename}`;
    await db.prepare("UPDATE shops SET logo_url = ?, updated_at = now() WHERE id = ?").run(url, shopId);

    return NextResponse.json({ url, filename }, { status: 201 });
  } catch (error) {
    console.error("Error uploading logo:", error);
    return NextResponse.json({ error: "Upload fail hua" }, { status: 500 });
  }
}
