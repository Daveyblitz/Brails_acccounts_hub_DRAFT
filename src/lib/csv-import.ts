import { parse } from "csv-parse/sync";
import { db } from "@/lib/db";
import { testAccountSchema } from "@/lib/validation";
import { toAccountData } from "@/lib/accounts";
import { Capability } from "@prisma/client";

export const CSV_COLUMNS = [
  "label",
  "accountNumber",
  "accountName",
  "provider",
  "country",
  "currency",
  "rail",
  "accountType",
  "capability",
  "funded",
  "notes",
] as const;

export type RowResult =
  | { row: number; status: "created"; id: string; label: string }
  | { row: number; status: "error"; label: string; error: string };

type RawRow = Record<string, string>;

function parseFunded(value: string | undefined): boolean {
  if (!value) return false;
  return ["true", "1", "yes", "y"].includes(value.trim().toLowerCase());
}

const CAPABILITY_VALUES = new Set(["PAYIN", "PAYOUT", "BOTH"]);

// Blank defaults to BOTH (matches TestAccount's own schema default) — but a
// non-blank value that doesn't match a real capability is a typo, not a
// choice, and gets rejected like an unknown country/currency code rather
// than silently mis-tagging the account.
function parseCapability(value: string | undefined): Capability {
  const v = (value ?? "").trim().toUpperCase();
  if (v === "") return "BOTH";
  if (CAPABILITY_VALUES.has(v)) return v as Capability;
  throw new Error(`Unknown capability "${value}" — must be PAYIN, PAYOUT, BOTH, or blank.`);
}

type NamedRow = { id: string; name: string };

// Looks up `name` in `cache` (case-insensitive); creates it via `tx` and
// caches the result if it doesn't exist yet. Shared by provider/rail/
// accountType resolution below — they differ only in which Prisma model
// they create against.
async function resolveOrCreate<T extends NamedRow>(
  cache: Map<string, T>,
  name: string | undefined,
  create: (name: string) => Promise<T>,
): Promise<T | undefined> {
  if (!name) return undefined;
  const key = name.toLowerCase();
  const existing = cache.get(key);
  if (existing) return existing;
  const created = await create(name);
  cache.set(key, created);
  return created;
}

/**
 * Imports accounts from CSV text. Every row is processed independently — one
 * bad row (unknown country code, missing label) doesn't abort the rest, so
 * an admin migrating fifty rows from a spreadsheet gets forty-nine imported
 * and a clear list of what to fix, not an all-or-nothing failure.
 */
export async function importAccountsCsv(csvText: string): Promise<RowResult[]> {
  let rows: RawRow[];
  try {
    rows = parse(csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as RawRow[];
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not parse file";
    return [{ row: 0, status: "error", label: "(file)", error: `CSV parse error: ${message}` }];
  }

  // Resolved once, up front, rather than per row — avoids N+1 queries across
  // a fifty-row import and lets provider/rail/accountType auto-creation
  // within the same import see values created by an earlier row in it.
  const [providers, countries, currencies, rails, accountTypes] = await Promise.all([
    db.provider.findMany(),
    db.country.findMany(),
    db.currency.findMany(),
    db.rail.findMany(),
    db.accountType.findMany(),
  ]);

  const providerByName = new Map(providers.map((p) => [p.name.toLowerCase(), p]));
  const railByName = new Map(rails.map((r) => [r.name.toLowerCase(), r]));
  const typeByName = new Map(accountTypes.map((t) => [t.name.toLowerCase(), t]));
  const countryByCode = new Map(countries.map((c) => [c.code.toUpperCase(), c]));
  const currencyByCode = new Map(currencies.map((c) => [c.code.toUpperCase(), c]));

  const results: RowResult[] = [];

  for (const [index, raw] of rows.entries()) {
    const rowNum = index + 2; // header is row 1; spreadsheets count from 1
    const label = raw.label?.trim() || `(row ${rowNum})`;

    try {
      const countryCode = raw.country?.trim().toUpperCase();
      const country = countryCode ? countryByCode.get(countryCode) : undefined;
      if (!country) {
        throw new Error(
          `Unknown country code "${raw.country ?? ""}" — add it under Manage vocabulary first.`,
        );
      }

      const currencyCode = raw.currency?.trim().toUpperCase();
      const currency = currencyCode ? currencyByCode.get(currencyCode) : undefined;
      if (!currency) {
        throw new Error(
          `Unknown currency code "${raw.currency ?? ""}" — add it under Manage vocabulary first.`,
        );
      }

      const capability = parseCapability(raw.capability);

      // Provider/rail/account type carry their whole value in one column,
      // so — unlike country/currency — there's nothing missing to fabricate
      // by creating them on the fly. Wrapped in a transaction together with
      // the account creation: if this row goes on to fail validation below,
      // any vocab row just auto-created here is rolled back with it rather
      // than leaking a now-orphaned provider/rail/type into the shared
      // vocabulary that nothing actually ended up referencing.
      const account = await db.$transaction(async (tx) => {
        const provider = await resolveOrCreate(providerByName, raw.provider?.trim(), (name) =>
          tx.provider.create({ data: { name } }),
        );
        const rail = await resolveOrCreate(railByName, raw.rail?.trim(), (name) =>
          tx.rail.create({ data: { name } }),
        );
        const accountType = await resolveOrCreate(typeByName, raw.accountType?.trim(), (name) =>
          tx.accountType.create({ data: { name } }),
        );

        const parsed = testAccountSchema.safeParse({
          label: raw.label,
          accountNumber: raw.accountNumber,
          accountName: raw.accountName || undefined,
          providerId: provider?.id ?? "",
          countryId: country.id,
          currencyId: currency.id,
          railId: rail?.id ?? "",
          accountTypeId: accountType?.id ?? "",
          capability,
          funded: parseFunded(raw.funded),
          disabled: false,
          notes: raw.notes || undefined,
        });

        if (!parsed.success) {
          const firstIssue = parsed.error.issues[0];
          throw new Error(firstIssue ? firstIssue.message : "Invalid row");
        }

        return tx.testAccount.create({ data: toAccountData(parsed.data) });
      });

      results.push({ row: rowNum, status: "created", id: account.id, label: account.label });
    } catch (e) {
      const error = e instanceof Error ? e.message : "Unknown error";
      results.push({ row: rowNum, status: "error", label, error });
    }
  }

  return results;
}
