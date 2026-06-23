import Link from "next/link";

export default function NotFound() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-12 text-center">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Paste Not Found</h1>
      <p className="text-gray-600 mb-6">
        This paste may have expired, reached its view limit, or never existed.
      </p>
      <Link href="/" className="text-blue-600 hover:underline">
        Create a new paste
      </Link>
    </main>
  );
}
