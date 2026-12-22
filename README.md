# मंडी होलसेलर (Mandi Wholeseller)

Single-role wholesale vegetable/fruit market app for one wholesaler. Manage daily prices, retailers, bills, payments, ledger dues, and reports.

## Tech stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui-style components
- PostgreSQL + Prisma
- NextAuth.js (Credentials: phone + password, JWT)
- react-hook-form + zod
- pdf-lib (bill PDF)
- recharts (dashboard chart)

## Prerequisites

- Node.js 18+
- PostgreSQL database (local, Neon, or Supabase)

## Setup

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment**

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/mandi_wholeseller?sslmode=require"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
```

3. **Migrate database**

```bash
npx prisma migrate dev --name init
```

Or, for a quick push without migration history:

```bash
npm run db:push
```

4. **Seed the wholesaler + sample products**

```bash
npm run db:seed
```

Seed credentials:

| Field    | Value       |
|----------|-------------|
| Phone    | 9999999999  |
| Password | Admin@123   |

5. **Run the app**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in.

## Deploy (Vercel + Neon/Supabase)

1. Create a Postgres database on Neon or Supabase.
2. Push the repo to GitHub and import into Vercel.
3. Set `DATABASE_URL`, `NEXTAUTH_SECRET`, and `NEXTAUTH_URL` in Vercel env vars.
4. Run migrations against production (`npx prisma migrate deploy`) or use `prisma db push` once.
5. Run `npm run db:seed` against production if you need the demo wholesaler (or create one manually).

## Scripts

| Script            | Purpose                          |
|-------------------|----------------------------------|
| `npm run dev`     | Local development                |
| `npm run build`   | Production build                 |
| `npm run db:seed` | Seed wholesaler + 3 products     |
| `npm run db:studio` | Prisma Studio                  |

## App routes

- `/login` — wholesaler login
- `/dashboard` — today's sales, dues, chart, quick actions
- `/prices` — bulk daily price update + history
- `/products` — product CRUD (soft delete)
- `/retailers` — retailer CRUD + profile (`/retailers/[id]`)
- `/bills` — list / new / detail + PDF + WhatsApp share
- `/payments` — receive payment
- `/ledger` — due book with running balance
- `/reports` — monthly sales + dues CSV export

See `NOTES.md` for where business logic lives and how to extend the app.
