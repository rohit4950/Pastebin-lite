import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";

export const dynamic = "force-dynamic";

function getCurrentTime(headersList: Headers): Date {
  if (process.env.TEST_MODE === "1") {
    const testNowMs = headersList.get("x-test-now-ms");
    if (testNowMs) {
      const ms = parseInt(testNowMs, 10);
      if (!isNaN(ms)) {
        return new Date(ms);
      }
    }
  }
  return new Date();
}

export default async function PastePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headersList = await headers();
  const now = getCurrentTime(headersList);

  const paste = await prisma.paste.findUnique({ where: { id } });

  if (!paste) {
    notFound();
  }

  if (paste.expiresAt && now >= paste.expiresAt) {
    notFound();
  }

  if (paste.maxViews !== null && paste.views >= paste.maxViews) {
    notFound();
  }

  // Increment view count atomically
  const updated = await prisma.paste.updateMany({
    where: {
      id,
      ...(paste.maxViews !== null ? { views: { lt: paste.maxViews } } : {}),
    },
    data: {
      views: { increment: 1 },
    },
  });

  if (updated.count === 0) {
    notFound();
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-4">
        <Link href="/" className="text-blue-600 hover:underline text-sm">
          &larr; Create new paste
        </Link>
      </div>
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
        <pre className="whitespace-pre-wrap break-words font-mono text-sm text-gray-800">{paste.content}</pre>
      </div>
      <div className="mt-4 text-xs text-gray-500 space-y-1">
        {paste.expiresAt && (
          <p>Expires: {paste.expiresAt.toISOString()}</p>
        )}
        {paste.maxViews !== null && (
          <p>Remaining views: {paste.maxViews - paste.views - 1}</p>
        )}
      </div>
    </main>
  );
}
