import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function getCurrentTime(request: NextRequest): Date {
  if (process.env.TEST_MODE === "1") {
    const testNowMs = request.headers.get("x-test-now-ms");
    if (testNowMs) {
      const ms = parseInt(testNowMs, 10);
      if (!isNaN(ms)) {
        return new Date(ms);
      }
    }
  }
  return new Date();
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const now = getCurrentTime(request);

  const paste = await prisma.paste.findUnique({ where: { id } });

  if (!paste) {
    return NextResponse.json({ error: "Paste not found" }, { status: 404 });
  }

  // Check time-based expiry
  if (paste.expiresAt && now >= paste.expiresAt) {
    return NextResponse.json({ error: "Paste has expired" }, { status: 404 });
  }

  // Check view-count limit
  if (paste.maxViews !== null && paste.views >= paste.maxViews) {
    return NextResponse.json({ error: "Paste view limit exceeded" }, { status: 404 });
  }

  // Increment view count atomically and check constraint
  const updated = await prisma.paste.updateMany({
    where: {
      id,
      ...(paste.maxViews !== null ? { views: { lt: paste.maxViews } } : {}),
    },
    data: {
      views: { increment: 1 },
    },
  });

  // If no rows were updated, another request consumed the last view
  if (updated.count === 0) {
    return NextResponse.json({ error: "Paste view limit exceeded" }, { status: 404 });
  }

  const remainingViews = paste.maxViews !== null ? paste.maxViews - paste.views - 1 : null;

  return NextResponse.json({
    content: paste.content,
    remaining_views: remainingViews,
    expires_at: paste.expiresAt ? paste.expiresAt.toISOString() : null,
  });
}
