import { NextResponse } from "next/server";
import { createReadStream, existsSync } from "fs";
import path from "path";

const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

// GET /uploads/<file> — runtime se serve karta hai public/uploads/ ke files
// (next start build-time public snapshot use karta hai, isliye runtime par
//  upload kiye gaye logos ke liye ye route zaruri hai)
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;
  // Directory traversal se bachao
  const safe = path.basename(file);
  const ext = path.extname(safe).toLowerCase();
  if (!MIME[ext]) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = path.join(process.cwd(), "public", "uploads", safe);
  if (!existsSync(filePath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const stream = createReadStream(filePath);
  return new Response(ReadableStreamFromNodeStream(stream), {
    headers: {
      "Content-Type": MIME[ext],
      "Cache-Control": "public, max-age=604800",
    },
  });
}

// Minimal Node stream -> Web ReadableStream adapter
function ReadableStreamFromNodeStream(nodeStream: NodeJS.ReadableStream) {
  return new ReadableStream({
    async start(controller) {
      nodeStream.on("data", (chunk: Buffer) => controller.enqueue(new Uint8Array(chunk)));
      nodeStream.on("end", () => controller.close());
      nodeStream.on("error", (err) => controller.error(err));
    },
  });
}
