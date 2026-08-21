import { db } from "@/lib/db";
import type { Prisma, Capability } from "@prisma/client";
import type { TestAccountInput } from "@/lib/validation";

// A function, not a frozen constant: `new Date()` has to be evaluated fresh
// on every call. Next.js keeps this module loaded for the life of the
// server process, so a module-level `const` here would capture "now" once
// at server startup and every query would filter against that same stale
// instant forever — reservations would never appear to expire.
function withRelations() {
  return {
    provider: true,
    country: true,
    currency: true,
    rail: true,
    accountType: true,
    // "Active" = not released AND not past its own expiry. Excluding
    // expired-but-never-released rows here is what makes an account show
    // as Available again the moment anyone next looks at it — no scheduled
    // cleanup job needed for correctness (see the Reservation model in
    // prisma/schema.prisma for the full reasoning).
    reservations: {
      where: { releasedAt: null, expiresAt: { gt: new Date() } },
      take: 1,
      orderBy: { startedAt: "desc" as const },
    },
  } as const;
}

export function listAccounts() {
  return db.testAccount.findMany({
    include: withRelations(),
    orderBy: [{ disabled: "asc" }, { label: "asc" }],
  });
}

export type AccountFilters = {
  q?: string;
  providerId?: string;
  countryId?: string;
  currencyId?: string;
  railId?: string;
  accountTypeId?: string;
  capability?: Capability;
  funded?: boolean;
  status?: "available" | "disabled" | "all";
  // "stale-first" surfaces accounts most overdue for a "this worked" check —
  // the triage view for keeping the hub trustworthy, not just discoverable.
  sort?: "label" | "stale-first" | "fresh-first";
};

export function searchAccounts(filters: AccountFilters) {
  const where: Prisma.TestAccountWhereInput = {};

  if (filters.q) {
    // label/notes/accountName only — never accountNumber. Searching by the
    // real number would defeat the point of masking it everywhere else.
    where.OR = [
      { label: { contains: filters.q, mode: "insensitive" } },
      { accountName: { contains: filters.q, mode: "insensitive" } },
      { notes: { contains: filters.q, mode: "insensitive" } },
    ];
  }

  if (filters.providerId) where.providerId = filters.providerId;
  if (filters.countryId) where.countryId = filters.countryId;
  if (filters.currencyId) where.currencyId = filters.currencyId;
  if (filters.railId) where.railId = filters.railId;
  if (filters.accountTypeId) where.accountTypeId = filters.accountTypeId;

  // A BOTH-capability account satisfies a request for either direction, so
  // filtering for PAYIN also has to include BOTH, not just an exact match.
  if (filters.capability === "PAYIN" || filters.capability === "PAYOUT") {
    where.capability = { in: [filters.capability, "BOTH"] };
  } else if (filters.capability === "BOTH") {
    where.capability = "BOTH";
  }

  if (filters.funded) where.funded = true;

  if (filters.status === "available") where.disabled = false;
  else if (filters.status === "disabled") where.disabled = true;
  // "all" / unset: no filter — matches the browse page's existing default
  // of showing everything with disabled rows visually dimmed.

  const orderBy: Prisma.TestAccountOrderByWithRelationInput[] =
    filters.sort === "stale-first"
      ? [{ disabled: "asc" }, { lastVerifiedAt: { sort: "asc", nulls: "first" } }]
      : filters.sort === "fresh-first"
        ? [{ disabled: "asc" }, { lastVerifiedAt: { sort: "desc", nulls: "last" } }]
        : [{ disabled: "asc" }, { label: "asc" }];

  return db.testAccount.findMany({
    where,
    include: withRelations(),
    orderBy,
  });
}

export function getAccount(id: string) {
  return db.testAccount.findUnique({ where: { id }, include: withRelations() });
}

export function createAccount(input: TestAccountInput) {
  return db.testAccount.create({
    data: {
      label: input.label,
      accountNumber: input.accountNumber,
      accountName: input.accountName || null,
      providerId: input.providerId,
      countryId: input.countryId,
      currencyId: input.currencyId,
      railId: input.railId,
      accountTypeId: input.accountTypeId,
      capability: input.capability,
      funded: input.funded,
      disabled: input.disabled,
      notes: input.notes || null,
    },
  });
}

export function updateAccount(id: string, input: TestAccountInput) {
  return db.testAccount.update({
    where: { id },
    data: {
      label: input.label,
      accountNumber: input.accountNumber,
      accountName: input.accountName || null,
      providerId: input.providerId,
      countryId: input.countryId,
      currencyId: input.currencyId,
      railId: input.railId,
      accountTypeId: input.accountTypeId,
      capability: input.capability,
      funded: input.funded,
      disabled: input.disabled,
      notes: input.notes || null,
    },
  });
}

export function deleteAccount(id: string) {
  return db.testAccount.delete({ where: { id } });
}

// Sorted alphabetically so <select> options are predictable, not
// insertion-order, once admins start adding their own values.
export async function listVocab() {
  const [providers, countries, currencies, rails, accountTypes] = await Promise.all([
    db.provider.findMany({ orderBy: { name: "asc" } }),
    db.country.findMany({ orderBy: { name: "asc" } }),
    db.currency.findMany({ orderBy: { name: "asc" } }),
    db.rail.findMany({ orderBy: { name: "asc" } }),
    db.accountType.findMany({ orderBy: { name: "asc" } }),
  ]);
  return { providers, countries, currencies, rails, accountTypes };
}
