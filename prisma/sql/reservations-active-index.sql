-- Partial unique index: at most one ACTIVE (unreleased) reservation per
-- account at a time. This is the real, database-enforced guarantee against
-- two people reserving the same account in a race — the application-level
-- check in reserveAccountAction (src/app/reserve-actions.ts) is the fast
-- path, this is the backstop that holds even under concurrent requests.
--
-- Not expressible in prisma/schema.prisma: Prisma's schema DSL has no
-- WHERE-qualified unique constraint. Applied via `prisma db execute`
-- (see the db:push and db:reset scripts in package.json) rather than a
-- migration, matching the rest of the project's db-push-based workflow.
CREATE UNIQUE INDEX IF NOT EXISTS reservations_one_active_per_account
  ON reservations ("accountId")
  WHERE "releasedAt" IS NULL;
