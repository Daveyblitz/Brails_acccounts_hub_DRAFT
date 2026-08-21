# Test Account Hub — Project Summary

**Status:** Draft — pending review

---

## Problem

Mr.Bernard Parah - "Hi Dolami, how are you doing
[8:55 PM]the problem : when our team integrates new apis or providers, in order to test them, they have to looking for accounts to use in testing these payments. When other companies integrate our apis, they also need to test out the payments.

This is the problem defined, come up with an elegant solution that totally eliminates this problem as a recurring problem"

## Solution

**Test Account Hub** — a centralized, searchable web application that acts as the single source of truth for company-owned test accounts used in payment integration testing.

The application manages accounts that already exist. It stores, organizes, and exposes existing testing resources so they can be found in seconds instead of rediscovered from scratch on every integration.

## Core v1 Features

- **Account repository** — structured records: name, masked account number, bank, provider, country, currency, payment rail, account type, notes
- **Search** — by bank, provider, country, currency, or rail
- **Filters** — narrow to Nigerian accounts, wallet accounts, merchant accounts, bank-transfer accounts, etc.
- **Account status** — Available / Reserved / In Use / Disabled
- **One-click copy** of account details
- **Notes** on every account (e.g. "webhook testing only")
- **Admin interface** — add, edit, disable, delete accounts
- **Authentication** — restricted to the Brails team (sign-in method below, pending decision)

## Proposed Additions to v1 (pending decision)

Two features from the original future-enhancements list are proposed for pull-forward into v1, because they target *recurrence* directly rather than just discovery:

- **Verification / freshness tracking** — a "this worked" action stamps who verified an account and when; a freshness badge flags accounts unverified for 30+/90+ days. Without this, the hub silently accumulates dead accounts and risks becoming the same stale reference document it's meant to replace. A small addition relative to the problem it prevents.
- **Reservation system** — reserve an account for a time-boxed test window so two developers don't collide on the same account mid-integration. Auto-expires if not released.

Recommendation is to include both, or at minimum verification. Final call is the team's — flagged here for visibility rather than decided unilaterally.

## Explicitly Out of Scope for v1

- REST API for automated test suites (e.g. `GET /accounts?provider=GTBank`) — natural v2 addition once there's a consumer for it
- Sandbox credentials / API key storage — needs proper secrets handling, not a plain database column
- Slack bot integration
- Usage analytics dashboard
- Approval workflows for adding accounts
- Automated account verification against provider APIs


## Access for External Integrators

The original problem statement covers both sides: Brails developers integrating new providers, *and* companies integrating Brails' APIs.

The plan is to build the internal tool first and extend access outward once it's proven. That sequencing is deliberate — the internal case is where the account data lives, where the vocabularies get settled, and where problems are cheap to find. Opening the same system to external users raises real questions about data separation and which accounts an outside company should see, and those are much easier to answer against a working system than a blank page.

Architecturally, v1 is built so this extension is additive rather than a rewrite: authentication, roles, and account visibility are handled as distinct concerns from the start, so introducing an external role later means adding a permission boundary, not restructuring the application.

## Tech Stack

- **Framework:** Next.js (App Router), TypeScript, React
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Hosting:** Public deployment (e.g. Vercel + managed Postgres), seeded with realistic fake data during development
- **Repository:** GitHub, open source

One codebase for frontend and backend — the same route handlers that serve the web app today can double as the public REST API mentioned above, if and when that's needed later.

## Architecture Notes

- **Controlled vocabularies, not free text.** Provider, country, currency, payment rail, and account type are managed reference lists, not typed-in strings. This is the difference between filters that stay reliable and filters that quietly break the moment someone types "GTBank" one day and "GT Bank" the next.
- **Reservations are their own record, not a status flag.** This gives a full history of who used what and when, and lets reservations auto-expire instead of accounts getting stuck marked "In Use" indefinitely.
- **Every sensitive action is logged.** Creating, editing, deleting, reserving, and — critically — *revealing* an unmasked account number all write to an audit trail.
- **Account numbers are masked by default** in every list and detail view, shown in full only on explicit action.

## Security & Data Handling

This system will eventually hold real payment account details for a payments company, so this is treated as a first-class concern rather than an afterthought:

- Account numbers masked by default; revealing one is a logged action
- Authentication required on every route, including any future API
- No API keys or sandbox secrets stored in v1 — that needs encryption design beyond a database column, so it's deferred rather than half-built
- Development and demos run on fake seed data; real account data is added only once hosting is settled

## Assumptions

- Scale is team-sized: realistically hundreds of accounts and dozens of users, not a high-throughput system
- Accounts are entered manually (and via CSV import) rather than synced automatically from providers
- v1 serves internal Brails users; access for external integrators follows in a later phase, as described above
- Fake data is used for now; real account numbers go into a deployment only once hosting is decided

## Open Questions

- **Sign-in method** — Google SSO restricted to the company domain is the simplest option. If not, invite-only email/password is the fallback.
- **Reservation and verification** — part of v1, or held for a later phase as originally scoped?

---

*This summary reflects the current plan and is open to revision based on feedback.*
