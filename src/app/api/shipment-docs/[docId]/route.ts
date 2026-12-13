import { NextRequest } from "next/server";
import { db } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ docId: string }> }) {
  const { docId } = await params;

  const doc = await db.shipmentDocument.findUnique({ where: { id: docId } });
  if (!doc) return new Response("Not found", { status: 404 });

  const encoded = encodeURIComponent(doc.name).replace(/'/g, "%27");

  return new Response(doc.data, {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Disposition": `attachment; filename="${encoded}"; filename*=UTF-8''${encoded}`,
      "Content-Length": String(doc.sizeBytes),
      "Cache-Control": "private, no-store",
    },
  });
}
