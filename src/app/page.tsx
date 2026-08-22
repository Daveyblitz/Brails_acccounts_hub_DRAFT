import Link from "next/link";
import { listVocab, searchAccounts, type AccountFilters } from "@/lib/accounts";
import { capabilityLabel, maskAccountNumber } from "@/lib/format";
import { requireUser } from "@/lib/rbac";
import { AccountNumberCell } from "@/components/AccountNumberCell";
import { AccountStatusCell } from "@/components/AccountStatusCell";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import { RequestAccountForm } from "@/components/RequestAccountForm";

// Filter results change with every request (and availability changes as
// people reserve/release accounts), so this page must never be cached.
export const dynamic = "force-dynamic";

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function Home(props: PageProps<"/">) {
  const user = await requireUser();
  const sp = await props.searchParams;

  const filters: AccountFilters = {
    q: firstValue(sp.q) || undefined,
    providerId: firstValue(sp.providerId) || undefined,
    countryId: firstValue(sp.countryId) || undefined,
    currencyId: firstValue(sp.currencyId) || undefined,
    railId: firstValue(sp.railId) || undefined,
    accountTypeId: firstValue(sp.accountTypeId) || undefined,
    capability:
      (firstValue(sp.capability) as AccountFilters["capability"]) || undefined,
    funded: firstValue(sp.funded) === "on",
    status: (firstValue(sp.status) as AccountFilters["status"]) || "all",
    sort: (firstValue(sp.sort) as AccountFilters["sort"]) || "label",
  };

  const hasActiveFilters = Boolean(
    filters.q ||
      filters.providerId ||
      filters.countryId ||
      filters.currencyId ||
      filters.railId ||
      filters.accountTypeId ||
      filters.capability ||
      filters.funded ||
      (filters.status && filters.status !== "all") ||
      (filters.sort && filters.sort !== "label"),
  );

  const [accounts, vocab] = await Promise.all([searchAccounts(filters), listVocab()]);
  // "Available" now means genuinely free to use right now: not disabled and
  // not sitting under an active reservation — not just "not disabled".
  const active = accounts.filter((a) => !a.disabled && a.reservations.length === 0).length;

  // Human-readable version of the active filters, so a logged request tells
  // an admin exactly what was searched for — "Country: Kenya · Rail: SWIFT"
  // rather than a raw querystring of internal IDs.
  const filtersSummary = [
    filters.q && `Search: "${filters.q}"`,
    filters.providerId &&
      `Provider: ${vocab.providers.find((p) => p.id === filters.providerId)?.name}`,
    filters.countryId &&
      `Country: ${vocab.countries.find((c) => c.id === filters.countryId)?.name}`,
    filters.currencyId &&
      `Currency: ${vocab.currencies.find((c) => c.id === filters.currencyId)?.code}`,
    filters.railId && `Rail: ${vocab.rails.find((r) => r.id === filters.railId)?.name}`,
    filters.accountTypeId &&
      `Type: ${vocab.accountTypes.find((t) => t.id === filters.accountTypeId)?.name}`,
    filters.capability && `Capability: ${capabilityLabel(filters.capability)}`,
    filters.funded && "Funded only",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto w-full max-w-7xl px-6 py-10">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Test Account Hub
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {accounts.length} matching · {active} available
            </p>
          </div>
          {user.role === "ADMIN" && (
            <Link
              href="/admin/accounts"
              className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
            >
              Manage accounts
            </Link>
          )}
        </header>

        {/* Plain GET form: filtering works without client JS, and the
            resulting URL is shareable/bookmarkable — "here's the filtered
            view for NGN payout testing" is a real use case for this tool. */}
        <form
          method="get"
          className="mb-6 space-y-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <input
            type="search"
            name="q"
            defaultValue={filters.q}
            placeholder="Search label, account name or notes…"
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />

          <div className="flex flex-wrap gap-2">
            <select
              name="providerId"
              defaultValue={filters.providerId ?? ""}
              className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="">All providers</option>
              {vocab.providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              name="countryId"
              defaultValue={filters.countryId ?? ""}
              className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="">All countries</option>
              {vocab.countries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              name="currencyId"
              defaultValue={filters.currencyId ?? ""}
              className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="">All currencies</option>
              {vocab.currencies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code}
                </option>
              ))}
            </select>

            <select
              name="railId"
              defaultValue={filters.railId ?? ""}
              className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="">All rails</option>
              {vocab.rails.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>

            <select
              name="accountTypeId"
              defaultValue={filters.accountTypeId ?? ""}
              className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="">All account types</option>
              {vocab.accountTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <select
              name="capability"
              defaultValue={filters.capability ?? ""}
              className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="">Any capability</option>
              <option value="PAYIN">{capabilityLabel("PAYIN")}</option>
              <option value="PAYOUT">{capabilityLabel("PAYOUT")}</option>
              <option value="BOTH">{capabilityLabel("BOTH")}</option>
            </select>

            <select
              name="status"
              defaultValue={filters.status ?? "all"}
              className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="all">All statuses</option>
              <option value="available">Available only</option>
              <option value="disabled">Disabled only</option>
            </select>

            <label className="flex items-center gap-1.5 rounded-md border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700">
              <input type="checkbox" name="funded" defaultChecked={filters.funded} />
              Funded only
            </label>

            <select
              name="sort"
              defaultValue={filters.sort ?? "label"}
              className="rounded-md border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="label">Sort: name</option>
              <option value="stale-first">Sort: needs verifying first</option>
              <option value="fresh-first">Sort: recently verified first</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              Apply filters
            </button>
            {hasActiveFilters && (
              <Link href="/" className="text-sm text-zinc-600 hover:underline dark:text-zinc-400">
                Clear all
              </Link>
            )}
          </div>
        </form>

        <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Account</th>
                <th className="px-4 py-3 font-medium">Provider</th>
                <th className="px-4 py-3 font-medium">Country</th>
                <th className="px-4 py-3 font-medium">Currency</th>
                <th className="px-4 py-3 font-medium">Rail</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Capability</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {accounts.map((account) => (
                <tr
                  key={account.id}
                  className={
                    account.disabled
                      ? "opacity-50"
                      : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  }
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-zinc-900 dark:text-zinc-100">
                      {account.label}
                    </div>
                    <AccountNumberCell
                      accountId={account.id}
                      maskedNumber={maskAccountNumber(account.accountNumber)}
                      label={account.label}
                      provider={account.provider.name}
                      country={account.country.name}
                      currency={account.currency.code}
                      rail={account.rail.name}
                      accountType={account.accountType.name}
                      notes={account.notes}
                    />
                    <FreshnessBadge
                      accountId={account.id}
                      lastVerifiedAt={account.lastVerifiedAt}
                      lastVerifiedByName={account.lastVerifiedByName}
                    />
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {account.provider.name}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {account.country.name}
                  </td>
                  <td className="px-4 py-3 font-mono text-zinc-700 dark:text-zinc-300">
                    {account.currency.code}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {account.rail.name}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {account.accountType.name}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {capabilityLabel(account.capability)}
                    {account.funded && (
                      <span className="ml-2 text-xs text-emerald-600 dark:text-emerald-400">
                        funded
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <AccountStatusCell
                      accountId={account.id}
                      disabled={account.disabled}
                      reservation={account.reservations[0]}
                      currentUser={{ id: user.id, role: user.role }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {accounts.length === 0 && (
          <div className="mt-6">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {hasActiveFilters
                ? "No accounts match these filters."
                : "No accounts yet. Run "}
              {!hasActiveFilters && <code className="font-mono">npm run db:seed</code>}
              {!hasActiveFilters && "."}
            </p>
            {hasActiveFilters && (
              <>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
                  Can&apos;t find what you need? Let an admin know what&apos;s missing.
                </p>
                <RequestAccountForm filtersSummary={filtersSummary} />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
