import Link from "next/link";
import { requireAdmin } from "@/lib/rbac";
import { CSV_COLUMNS } from "@/lib/csv-import";
import { ImportForm } from "./ImportForm";

export const dynamic = "force-dynamic";

export default async function ImportPage() {
  await requireAdmin();

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto w-full max-w-4xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Import accounts from CSV
          </h1>
          <Link
            href="/admin/accounts"
            className="text-sm font-medium text-zinc-700 hover:underline dark:text-zinc-300"
          >
            Back to accounts
          </Link>
        </div>

        <div className="mb-8 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
            First row must be a header with these column names. Rows are imported
            independently — one bad row doesn&apos;t block the rest.
          </p>
          <div className="overflow-x-auto rounded border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 dark:bg-zinc-800">
                <tr>
                  {CSV_COLUMNS.map((c) => (
                    <th key={c} className="whitespace-nowrap px-2 py-1.5 font-medium">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="font-mono text-zinc-600 dark:text-zinc-400">
                  <td className="whitespace-nowrap px-2 py-1.5">GTBank NGN Payout A</td>
                  <td className="whitespace-nowrap px-2 py-1.5">9900123456</td>
                  <td className="whitespace-nowrap px-2 py-1.5">Ops Test 1</td>
                  <td className="whitespace-nowrap px-2 py-1.5">GTBank</td>
                  <td className="whitespace-nowrap px-2 py-1.5">NG</td>
                  <td className="whitespace-nowrap px-2 py-1.5">NGN</td>
                  <td className="whitespace-nowrap px-2 py-1.5">NIP</td>
                  <td className="whitespace-nowrap px-2 py-1.5">Bank Account</td>
                  <td className="whitespace-nowrap px-2 py-1.5">PAYIN</td>
                  <td className="whitespace-nowrap px-2 py-1.5">false</td>
                  <td className="whitespace-nowrap px-2 py-1.5">webhook testing only</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-zinc-500 dark:text-zinc-400">
            <li>
              <strong>country</strong>/<strong>currency</strong> must already exist (ISO codes,
              e.g. NG / NGN) — add new ones under Manage vocabulary first.
            </li>
            <li>
              <strong>provider</strong>/<strong>rail</strong>/<strong>accountType</strong> are
              created automatically if they don&apos;t already exist.
            </li>
            <li>
              <strong>capability</strong>: PAYIN, PAYOUT, or BOTH (defaults to BOTH).{" "}
              <strong>funded</strong>: true/false (defaults to false).
            </li>
            <li>accountName and notes are optional and may be left blank.</li>
          </ul>
        </div>

        <ImportForm />
      </div>
    </div>
  );
}
