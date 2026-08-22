import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/rbac";
import { resolveRequestAction } from "@/app/request-actions";

export const dynamic = "force-dynamic";

export default async function RequestsPage() {
  await requireAdmin();

  const requests = await db.accountRequest.findMany({
    orderBy: [{ resolved: "asc" }, { createdAt: "desc" }],
  });
  const open = requests.filter((r) => !r.resolved);

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto w-full max-w-4xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Account requests
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {open.length} open · {requests.length - open.length} resolved
            </p>
          </div>
          <Link
            href="/admin/accounts"
            className="text-sm font-medium text-zinc-700 hover:underline dark:text-zinc-300"
          >
            Back to accounts
          </Link>
        </div>

        <div className="space-y-3">
          {requests.map((r) => (
            <div
              key={r.id}
              className={`rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 ${
                r.resolved ? "opacity-50" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {r.description}
                  </p>
                  {r.filtersSummary && (
                    <p className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {r.filtersSummary}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                    {r.requesterName} ({r.requesterEmail}) ·{" "}
                    {r.createdAt.toLocaleDateString("en-GB")}
                  </p>
                </div>
                {!r.resolved && (
                  <form action={resolveRequestAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <button
                      type="submit"
                      className="whitespace-nowrap rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
                    >
                      Mark resolved
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>

        {requests.length === 0 && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No requests yet — this fills up when a search comes back empty.
          </p>
        )}
      </div>
    </div>
  );
}
