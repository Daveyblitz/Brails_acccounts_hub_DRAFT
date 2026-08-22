"use client";

import { useActionState } from "react";
import { requestAccountAction, type RequestFormState } from "@/app/request-actions";

const initialState: RequestFormState = {};

export function RequestAccountForm({ filtersSummary }: { filtersSummary: string }) {
  const [state, formAction, pending] = useActionState(requestAccountAction, initialState);

  if (state.submitted) {
    return (
      <p className="mt-4 text-sm text-emerald-700 dark:text-emerald-400">
        Request logged — an admin will follow up.
      </p>
    );
  }

  return (
    <form action={formAction} className="mt-4 flex max-w-md flex-col gap-2">
      <input type="hidden" name="filtersSummary" value={filtersSummary} />
      <textarea
        name="description"
        rows={3}
        placeholder="What were you trying to test? e.g. a funded USD payout account on ACH"
        className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
      />
      {state.error && <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "Sending…" : "Request an account"}
      </button>
    </form>
  );
}
