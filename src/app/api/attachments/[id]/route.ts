import { NextRequest } from "next/server";
import { db } from "@/lib/db";

/** GET /api/attachments/:id — inline preview by default, ?download=1 forces a download. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = await db.attachment.findUnique({ where: { id } });
  if (!file) return new Response("Not found", { status: 404 });

  const encoded = encodeURIComponent(file.name).replace(/'/g, "%27");
  const disposition = req.nextUrl.searchParams.get("download") ? "attachment" : "inline";

  return new Response(file.data, {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Disposition": `${disposition}; filename="${encoded}"; filename*=UTF-8''${encoded}`,
      "Content-Length": String(file.sizeBytes),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
