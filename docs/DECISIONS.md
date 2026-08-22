# Decisions

A short log of choices that aren't obvious from reading the code, in the order they came up. Format: what was decided, why, what else was considered, and what it costs.

## Controlled vocabularies instead of free text or enums

**Decision:** Provider, Country, Currency, Rail, and AccountType are database tables, not free-text columns or Prisma enums.

**Why:** Free text rots — "GTBank", "GT Bank", and "Guaranty Trust" silently become three different filter values, and the search stops being trustworthy, which is the exact failure this project exists to prevent. Enums are type-safe but need a code change and a deploy to add a value, and onboarding new providers is the whole premise of the tool.

**Alternatives considered:** Enums (rejected — too rigid for a value set that grows in normal use). Free text with fuzzy matching at query time (rejected — treats a data-modeling problem as a search problem, and still lets bad data in).

**Cost:** Every account references five foreign keys instead of five strings. Admins manage vocabulary through its own small CRUD surface (`/admin/vocab`) rather than typing values directly.

## Reservation status is derived, not stored

**Decision:** `TestAccount` has no `status` column. Whether an account is "reserved" is computed at query time from the `Reservation` table: `releasedAt IS NULL AND expiresAt > now()`.

**Why:** A stored status column requires something to update it when a reservation expires — a cron job, or hoping people remember to click "release." Deriving it means an expired-but-never-released reservation self-heals the instant anyone next looks at the account, with no background job required for correctness.

**Consequence:** The hard guarantee against two people reserving the same account in a race can't come from application logic alone (a read-then-write has a race window). It comes from a Postgres partial unique index — `CREATE UNIQUE INDEX ... ON reservations (accountId) WHERE releasedAt IS NULL` — which Prisma's schema language can't express (no WHERE-qualified unique constraint). It lives in `prisma/sql/reservations-active-index.sql` and is applied by `npm run db:push` / `db:reset`, not by `schema.prisma` itself. **A bare `prisma db push` will silently skip it.** This was actually missed for a stretch of development — the index existed live on the database (applied by hand) but had no committed, reproducible source until a later review caught it.

## `prisma db push` instead of `prisma migrate dev`

**Decision:** Schema changes are applied with `db push`, not migration files, after the first migration.

**Why:** `migrate dev` needs a second "shadow" database to validate a migration before applying it. In this environment, Prisma's auto-managed shadow database got stuck holding stale state across restarts and blocked every subsequent migration — even after resetting the main database and pointing at a fresh, never-used shadow database name, the same class of failure kept recurring (each attempt that got interrupted mid-way, e.g. by a dropped connection, left the shadow database half-built for the next attempt to trip over). `db push` skips the shadow-database step entirely.

**Alternatives considered:** Debugging Prisma Dev's shadow-database internals further (abandoned — diminishing returns for a pre-launch schema that's still moving). A separate, permanent shadow database (viable, deferred — worth doing once the schema stabilizes and proper migration history becomes valuable).

**Cost:** `prisma/migrations/` only reflects the very first schema version. The database and `schema.prisma` are fully in sync at all times, but the migration history doesn't show every step that got there. Revisit before this needs to run in an environment where migration history matters (e.g. a compliance audit trail of schema changes).

## Neon over a local Postgres for development

**Decision:** Local development runs against hosted Neon Postgres, not a local database.

**Why:** Local development initially ran on `prisma dev`'s bundled local Postgres server. On this network, that process died or entered a zombie state (port listening, but no connection actually completing) repeatedly over the course of a single session — including at least once where the process needed a hard stop/restart, not just a retry. Moving to Neon removed that instability, and it's the real deployment target anyway, so there's no dev/prod parity gap to worry about later.

**Cost:** Every query is a network round trip instead of local. In practice this has shown up as one specific, consistent pattern: the *first* database connection from a freshly started process occasionally fails once and succeeds immediately on retry (a Neon cold-start characteristic, not a real outage). Scripts that talk to the database should tolerate one retry; the running app itself hasn't shown this issue since its connection pool stays warm.

## Auth: email + password now, Google SSO left open

**Decision:** Invite-only email/password via Auth.js's Credentials provider. No sign-up route — accounts are created by an admin.

**Why:** Whether Brails is on Google Workspace (which would make SSO the obviously better fit — no passwords to store, access revoked automatically when someone leaves) was never confirmed. Building password auth now, with SSO left addable later, avoided blocking the rest of the build on an external answer.

**Consequence:** Adding a Google provider later is one more entry in `src/lib/auth.ts`'s `providers` array — the `User` model, session shape (`role` on the JWT), and every `requireUser()`/`requireAdmin()` call site are unaffected either way. This was a deliberate design constraint, not an accident: session/role handling was written provider-agnostic from the start.

## Audit log: one write path, denormalized actor identity

**Decision:** `recordAudit()` in `src/lib/audit.ts` is the only place that writes to `AuditLog`. Every entry stores both a nullable FK to `User` and a plain-string `actorEmail`.

**Why:** A single write path means the shape of an audit entry can't drift between call sites. Denormalizing the actor's email (rather than relying solely on the FK) means the audit trail still shows *who* did something even after that user is deleted — the FK goes null, the email stays. The same pattern is used for `Reservation.userEmail`/`userName` and `TestAccount.lastVerifiedByName`.

**Consequence:** A few things reasonably could have been audited and initially weren't — account requests being the one case this actually caught (found and fixed in a later review pass, since it broke the "everything meaningful is audited" principle every other mutation follows).

## CSV import: auto-create some vocab, require the rest to exist

**Decision:** Provider, rail, and account type can be auto-created from a CSV row if they don't already exist. Country and currency cannot — an unrecognized code is a row error.

**Why:** A CSV column for provider/rail/type carries its *entire* value (a name) — there's nothing missing to fabricate by creating it. A country/currency column carries only a *code* ("NG"); auto-creating a country from a code alone would mean inventing a name with no real information to base it on. Requiring the vocab to exist first (a 10-second fix under Manage Vocabulary) is safer than guessing.

**Consequence:** Vocab auto-creation and the account creation for a row happen inside one database transaction — if the row fails validation after a new provider was auto-created, the provider creation rolls back too, rather than leaving an orphaned, unused vocabulary entry. (This wasn't true in the first version of the import logic; a later review caught and fixed it.)

## System fonts instead of `next/font/google`

**Decision:** The app uses system font stacks, not Next's Google Fonts integration.

**Why:** `next/font/google` fetches from `fonts.googleapis.com` at build/dev time. On a restricted network, that fetch timed out on every single page render, adding multiple seconds to each request. An internal tool has no real need to look identical across every OS, and removing the dependency also removes a hard external-network requirement from the build itself — relevant for whatever environment this eventually deploys to.

## Server actions and plain `<form>`s over client-side state management

**Decision:** Filtering, CRUD, reservation, and verification are all plain HTML forms posting to server actions — no client-side fetch layer, no global state library.

**Why:** Filters work via `<form method="get">`, which means filtering functions without JavaScript and produces a shareable, bookmarkable URL — "here's the filtered view for NGN payout accounts" is a real use case for this tool. Mutations use server actions bound directly to forms, which is the framework-native pattern for this Next.js version and needed no additional client-state plumbing. The two places genuine client interactivity was unavoidable — masked-number reveal/copy, and inline error feedback on the reserve form — use the smallest amount of client code that does the job (`useActionState`, `useTransition`), not a general client-state framework.
