# Pastebin Lite

A lightweight Pastebin-like web application where users can store and share text content via unique shareable links. Pastes can optionally expire based on time or view count.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma
- **Styling**: Tailwind CSS
- **Hosting**: Vercel

## Persistence Layer

This application uses **Neon PostgreSQL** as the persistence layer. Neon provides a serverless Postgres instance that persists data across Vercel serverless function invocations. The database schema is managed via Prisma ORM with a single `pastes` table storing content, view counts, and expiry metadata.

## Design Decisions

- **Atomic view counting**: Uses `updateMany` with a `WHERE views < max_views` condition to prevent race conditions under concurrent access. This ensures a paste is never served beyond its view limit.
- **nanoid for IDs**: Short, URL-safe, collision-resistant unique identifiers (10 chars).
- **TEST_MODE support**: When `TEST_MODE=1` env var is set, the app respects the `x-test-now-ms` header for deterministic time-based expiry testing.
- **No global mutable state**: All state is stored in the database; the app is fully compatible with serverless execution on Vercel.

## Running Locally

### Prerequisites

- Node.js 18+
- A PostgreSQL database (Neon free tier, or local Postgres)

### Steps

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd pastebin-lite

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your Neon (or local Postgres) connection string

# 4. Push the database schema
npx prisma db push

# 5. Run the development server
npm run dev
```

The app will be available at `http://localhost:3000`.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/healthz` | Health check |
| POST | `/api/pastes` | Create a new paste |
| GET | `/api/pastes/:id` | Fetch paste content (JSON) |
| GET | `/p/:id` | View paste (HTML) |

## Deployment to Vercel

1. Push code to GitHub
2. Import the repository in Vercel
3. Set environment variables:
   - `DATABASE_URL` - Your Neon Postgres connection string
   - `TEST_MODE` - Set to `1` for automated testing support
4. Deploy. Prisma generates the client during the build via `postinstall` script.
5. Run `npx prisma db push` once against your Neon database to create the table.
