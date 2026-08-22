# Test Account Hub — Design

**Status:** v1 built and deployed to Vercel, running against Neon.

This is the as-built companion to [PROJECT_SUMMARY.md](../PROJECT_SUMMARY.md), which was the pre-build proposal. Where they differ, this document reflects what actually exists.

## What it does

A centralized web app for the accounts the Brails team uses to test payment integrations. Search, filter, reserve, verify, and audit them — instead of asking in Slack every time a new integration needs a test account.

## Data model

Six entities, plus five small reference tables.

**Controlled vocabularies** (`Provider`, `Country`, `Currency`, `Rail`, `AccountType`) — tables, not free text or enums. Free text lets "GTBank" and "GT Bank" silently split into two filter values; enums would need a code change every time a new provider is onboarded, which is the whole point of the tool. Admins add new values at runtime through Manage Vocabulary; CSV import can also auto-create a new provider/rail/account type from its name alone, since the CSV supplies the whole value. Country and currency can't be auto-created the same way — a code alone ("NG") isn't enough to fabricate a real name, so an unrecognized code is a row error, not a silent guess.

**`TestAccount`** — the core entity. Two fields worth calling out: `capability` (PAYIN/PAYOUT/BOTH) and `funded`, both absent from the original spec. A search for "an NGN account" isn't useful on its own — testing a payout needs an account that can *receive*, testing a collection needs a *funded source*. Without these two fields, search returns results that are technically correct and practically useless.

**`Reservation`** — reserving an account for a test run. Status is deliberately not a stored column on `TestAccount`: "reserved" is derived at query time as `releasedAt IS NULL AND expiresAt > now()`. An expired-but-never-released reservation self-heals the moment anyone next looks at the account, with no scheduled cleanup job needed for correctness. The hard guarantee against two people reserving the same account in a race is a partial unique index that can't be expressed in Prisma's schema language — see [DECISIONS.md](./DECISIONS.md).

**`AuditLog`** — append-only. Every create/update/delete, every sign-in, and every *reveal* of an unmasked account number is recorded. `recordAudit()` in `src/lib/audit.ts` is the single write path — nothing writes to this table directly.

**`AccountRequest`** — "no account matched my filters" gap logging. A small task queue (open/resolved), not folded into `AuditLog`, since it needs its own admin-facing triage workflow rather than being a pure historical record.

**`User`** — email + password (bcrypt), `ADMIN` or `MEMBER` role. No sign-up route; accounts are created by an admin.

## Authorization

`src/proxy.ts` (Next 16's renamed `middleware.ts`) does an *optimistic* redirect-to-login for signed-out users on every route except `/login` itself. This is explicitly not the real boundary — Next's own guidance is that Proxy shouldn't do database work and shouldn't be relied on alone. The real boundary is `requireUser()` / `requireAdmin()` in `src/lib/rbac.ts`, called at the top of every page and every mutating server action, close to the actual data access.

Within that: reveal, verify, and reserve are self-serve — any signed-in user can do them, because that's the core workflow the tool exists to support. Releasing or extending *someone else's* reservation, and all account/vocabulary CRUD, requires either being the resource's owner or an `ADMIN`. That split is intentional, not an oversight — it's checked in `canManage()` (`src/lib/rbac.ts`), one shared predicate used both server-side and for UI visibility, so the two can't drift apart.

## Discovery

Search and nine-field faceted filtering (provider, country, currency, rail, type, capability, funded, status, sort) via a plain `<form method="get">` — filtering works without client JS, and the resulting URL is shareable and bookmarkable. Capability filtering treats a BOTH-capability account as satisfying either a PAYIN or PAYOUT request, not just an exact match.

Account numbers are masked everywhere by default (`••••1234`). Revealing or copying one is an explicit action that fetches the real value on demand and is recorded in the audit log — the unmasked number never reaches the browser until asked for.

## Verification / freshness

A "this worked" button stamps `lastVerifiedAt` / `lastVerifiedByName`. A freshness badge (green under 30 days, amber 30–90, red past 90 or never) makes staleness visible, and accounts can be sorted needs-verifying-first for triage. This is the feature that stops the hub from quietly becoming the stale reference document it was built to replace — it was originally scoped as a "future enhancement" but pulled forward into v1 for exactly that reason.

## Ingestion

CSV import (admin-only) for migrating an existing spreadsheet. Rows are processed independently — one bad row doesn't block the rest of a fifty-row import. Vocab auto-creation (provider/rail/accountType) and the account creation happen inside one transaction per row, so a row that fails validation after auto-creating a new provider rolls both back instead of leaving an orphaned, unused vocabulary entry.

## What's out of scope for v1

Carried over from the original proposal, still true:

- REST API for automated test suites — the route handlers underneath the UI would make this a small addition later, not a rewrite
- Sandbox credentials / API key storage — needs real secrets-management design, not a database column
- External customer-facing access — v1 is internal-only; the auth/role model is built so adding an external role later is an additive permission boundary, not a restructure
- Slack bot integration, usage analytics dashboard, approval workflows for adding accounts

## Known limitations

- **No admin UI for creating users.** The login page's own copy says "ask an admin to create one for you," but that page doesn't exist yet — the only way to add a `User` row today is directly in the database (`npm run db:studio`). Known gap, left as-is for now rather than built ahead of actual need.
- **Sign-in is email/password only.** Whether Brails is on Google Workspace (which would make SSO the better fit) was never confirmed. Adding a Google provider is a small addition to `src/lib/auth.ts`'s `providers` array — the session shape, role model, and route protection are unaffected either way.
- **No automated tests.** Everything in this document was verified manually against the real database during development (see [DECISIONS.md](./DECISIONS.md) for specifics), but there's no regression suite protecting it going forward.
- **Single migration file.** Most schema changes since the initial migration went through `prisma db push` rather than `prisma migrate dev`, after the shadow-database step proved unreliable in this environment (see DECISIONS.md). The schema is fully in sync with the database, but the migration history doesn't capture every step that got it there.

## Demo path

1. Sign in as the seeded admin.
2. Home page: search "GTBank", then clear it and filter to Nigeria + NIP + Payout capability.
3. Click "Show" then "Copy" on a masked account number — point out the audit log now has a REVEAL entry for it.
4. Reserve an account with a purpose; show the "Reserved by … until …" badge. Try reserving it again from a different account (or note that the database-level constraint would reject it) to show the double-booking guarantee.
5. Click "This worked" on an account; point out the freshness badge and the stale-first sort.
6. As admin: add a new provider under Manage Vocabulary, then show the CSV import page and its documented column format.
7. Filter to something with zero results; submit "Request an account"; switch to `/admin/requests` and mark it resolved.
