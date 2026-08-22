# Test Account Hub

A centralized, searchable repository of payment testing accounts for the Brails team — built so nobody has to ask "does anyone have a GTBank account I can use?" in Slack again.

See [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) for the original problem/solution brief, [docs/DESIGN.md](./docs/DESIGN.md) for how it's actually built, and [docs/DECISIONS.md](./docs/DECISIONS.md) for the reasoning behind the choices that aren't obvious from the code.

## Stack

Next.js 16 (App Router) · TypeScript · Prisma · PostgreSQL (Neon) · Auth.js (NextAuth v5) · Tailwind CSS

## Setup

**1. Install dependencies**

```bash
npm install
```

**2. Set up the database**

This app runs against Neon (hosted Postgres) — there's no local database to install. Create a free project at [neon.tech](https://neon.tech), then copy its *pooled* connection string (hostname contains `-pooler`).

```bash
cp .env.example .env
```

Fill in `.env`:

- `DATABASE_URL` — the Neon pooled connection string, with `&pgbouncer=true` appended (Neon's pooler is PgBouncer, and Prisma needs that flag to avoid prepared-statement collisions on pooled connections)
- `AUTH_SECRET` — generate one per environment, never reuse across environments:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
  ```

**3. Push the schema and seed data**

```bash
npm run db:push
npm run db:seed
```

Always use `npm run db:push`, not a bare `prisma db push` — it also applies `prisma/sql/reservations-active-index.sql`, a database constraint that can't be expressed in `schema.prisma` and is load-bearing (it's what stops two people reserving the same account at once). See [docs/DECISIONS.md](./docs/DECISIONS.md) for why.

The seed script prints a login on completion:

```
Email:    admin@brails.test
Password: changeme123
```

This account is for local dev and demos only — change or remove it before any deployment that isn't purely throwaway.

**4. Run it**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm run start` | Production build and run |
| `npm run lint` | ESLint |
| `npm run db:push` | Sync the database schema (schema.prisma changes) + apply the reservation index |
| `npm run db:seed` | Seed fake accounts, vocabulary, and the demo admin login |
| `npm run db:reset` | Drop and rebuild the database from scratch, then reseed — destructive, local/dev only |
| `npm run db:studio` | Prisma Studio, a GUI for browsing the database |

## Project structure

```
prisma/
  schema.prisma        Data model
  sql/                 Raw SQL that schema.prisma can't express (see docs/DECISIONS.md)
  seed.ts              Fake accounts + demo admin user

src/
  app/
    page.tsx           Main browse/search/filter page
    login/              Sign-in
    admin/              Admin-only: account CRUD, vocabulary, CSV import, requests
    *-actions.ts        Server actions not tied to a specific admin page
                          (reserve, verify, reveal, request-an-account, sign-out)
  lib/
    db.ts               Prisma client
    auth.ts             NextAuth config
    rbac.ts             requireUser() / requireAdmin() — the real authorization
                          boundary (proxy.ts is optimistic-only, see its own comments)
    audit.ts            The single write path for audit-log entries
    accounts.ts          Account search/filter/CRUD queries
    csv-import.ts        CSV import logic
    validation.ts         zod schemas, shared between client and server
    format.ts             Masking, freshness, capability display helpers
  components/           Shared client components
  proxy.ts               Route protection (Next 16 renamed middleware.ts → proxy.ts)
```

## Security notes

This app stores real payment account details for a payments company. A few things are deliberate:

- Account numbers are masked everywhere by default; revealing or copying one is an audited action.
- Every create/update/delete, every sign-in, and every reveal is recorded in an append-only audit log (`AuditLog` model).
- No API keys or sandbox secrets are stored — that needs proper encryption design, not a database column, so it's out of scope for now.
- Seed data is entirely fabricated (fake account numbers on a reserved prefix block). Real account data should only go into a deployment once hosting ownership is settled with whoever owns that decision.

## Deployment

Not yet deployed. The app is written to deploy cleanly to Vercel (it's a standard Next.js App Router app) against the same Neon database, or a separate Neon branch/project for production. Whoever picks this up should:

1. Set `DATABASE_URL` and a fresh `AUTH_SECRET` in the hosting provider's environment config — never reuse the local dev secret.
2. Run `npm run db:push && npm run db:seed` (or a real data migration) against the production database before first use.
3. Change or remove the seeded demo admin account.
