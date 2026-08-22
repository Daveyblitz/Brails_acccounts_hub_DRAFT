import Link from "next/link";
import { listAccounts } from "@/lib/accounts";
import { maskAccountNumber } from "@/lib/format";
import { requireAdmin } from "@/lib/rbac";
import { db } from "@/lib/db";
import { deleteAccountAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminAccountsPage() {
  await requireAdmin();
  const [accounts, openRequests] = await Promise.all([
    listAccounts(),
    db.accountRequest.count({ where: { resolved: false } }),
  ]);

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Manage accounts
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {accounts.length} total
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/requests"
              className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
            >
              Requests{openRequests > 0 && ` (${openRequests})`}
            </Link>
            <Link
              href="/admin/import"
              className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
            >
              Import CSV
            </Link>
            <Link
              href="/admin/vocab"
              className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
            >
              Manage vocabulary
            </Link>
            <Link
              href="/admin/accounts/new"
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              Add account
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Account</th>
                <th className="px-4 py-3 font-medium">Provider</th>
                <th className="px-4 py-3 font-medium">Country</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {accounts.map((account) => (
                <tr key={account.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-zinc-900 dark:text-zinc-100">
                      {account.label}
                    </div>
                    <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {maskAccountNumber(account.accountNumber)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {account.provider.name}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {account.country.name}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        account.disabled
                          ? "rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                          : "rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                      }
                    >
                      {account.disabled ? "Disabled" : "Available"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/accounts/${account.id}/edit`}
                        className="text-sm font-medium text-zinc-700 hover:underline dark:text-zinc-300"
                      >
                        Edit
                      </Link>
                      <form action={deleteAccountAction}>
                        <input type="hidden" name="id" value={account.id} />
                        <button
                          type="submit"
                          className="text-sm font-medium text-red-600 hover:underline dark:text-red-400"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {accounts.length === 0 && (
          <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
            No accounts yet.{" "}
            <Link href="/admin/accounts/new" className="underline">
              Add one
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}
