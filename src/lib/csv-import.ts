import { parse } from "csv-parse/sync";
import { db } from "@/lib/db";
import { testAccountSchema } from "@/lib/validation";
import { createAccount } from "@/lib/accounts";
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
  | { row: number; status: "created"; label: string }
  | { row: number; status: "error"; label: string; error: string };

type RawRow = Record<string, string>;

function parseFunded(value: string | undefined): boolean {
  if (!value) return false;
  return ["true", "1", "yes", "y"].includes(value.trim().toLowerCase());
}

function parseCapability(value: string | undefined): Capability {
  const v = (value ?? "").trim().toUpperCase();
  if (v === "PAYIN" || v === "PAYOUT" || v === "BOTH") return v;
  return "BOTH"; // matches TestAccount's own schema default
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

      // Provider/rail/account type carry their whole value in one column,
      // so — unlike country/currency — there's nothing missing to fabricate
      // by creating them on the fly.
      const providerName = raw.provider?.trim();
      let provider = providerName ? providerByName.get(providerName.toLowerCase()) : undefined;
      if (!provider && providerName) {
        provider = await db.provider.create({ data: { name: providerName } });
        providerByName.set(providerName.toLowerCase(), provider);
      }

      const railName = raw.rail?.trim();
      let rail = railName ? railByName.get(railName.toLowerCase()) : undefined;
      if (!rail && railName) {
        rail = await db.rail.create({ data: { name: railName } });
        railByName.set(railName.toLowerCase(), rail);
      }

      const typeName = raw.accountType?.trim();
      let accountType = typeName ? typeByName.get(typeName.toLowerCase()) : undefined;
      if (!accountType && typeName) {
        accountType = await db.accountType.create({ data: { name: typeName } });
        typeByName.set(typeName.toLowerCase(), accountType);
      }

      const parsed = testAccountSchema.safeParse({
        label: raw.label,
        accountNumber: raw.accountNumber,
        accountName: raw.accountName || undefined,
        providerId: provider?.id ?? "",
        countryId: country.id,
        currencyId: currency.id,
        railId: rail?.id ?? "",
        accountTypeId: accountType?.id ?? "",
        capability: parseCapability(raw.capability),
        funded: parseFunded(raw.funded),
        disabled: false,
        notes: raw.notes || undefined,
      });

      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        throw new Error(firstIssue ? firstIssue.message : "Invalid row");
      }

      const account = await createAccount(parsed.data);
      results.push({ row: rowNum, status: "created", label: account.label });
    } catch (e) {
      const error = e instanceof Error ? e.message : "Unknown error";
      results.push({ row: rowNum, status: "error", label, error });
    }
  }

  return results;
}
