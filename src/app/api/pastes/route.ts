import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { nanoid } from "nanoid";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { content, ttl_seconds, max_views } = body as Record<string, unknown>;

  if (!content || typeof content !== "string" || content.trim().length === 0) {
    return NextResponse.json({ error: "content is required and must be a non-empty string" }, { status: 400 });
  }

  if (ttl_seconds !== undefined && ttl_seconds !== null) {
    if (!Number.isInteger(ttl_seconds) || (ttl_seconds as number) < 1) {
      return NextResponse.json({ error: "ttl_seconds must be an integer >= 1" }, { status: 400 });
    }
  }

  if (max_views !== undefined && max_views !== null) {
    if (!Number.isInteger(max_views) || (max_views as number) < 1) {
      return NextResponse.json({ error: "max_views must be an integer >= 1" }, { status: 400 });
    }
  }

  const id = nanoid(10);

  let expiresAt: Date | null = null;
  if (ttl_seconds && typeof ttl_seconds === "number") {
    expiresAt = new Date(Date.now() + ttl_seconds * 1000);
  }

  await prisma.paste.create({
    data: {
      id,
      content: content as string,
      maxViews: max_views ? (max_views as number) : null,
      expiresAt,
    },
  });

  const baseUrl = request.headers.get("x-forwarded-proto") && request.headers.get("host")
    ? `${request.headers.get("x-forwarded-proto")}://${request.headers.get("host")}`
    : request.nextUrl.origin;

  return NextResponse.json({
    id,
    url: `${baseUrl}/p/${id}`,
  }, { status: 201 });
}
