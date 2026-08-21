"use client";

import { useActionState, useState } from "react";
import { reserveAccountAction, type ReserveFormState } from "@/app/reserve-actions";

const initialState: ReserveFormState = {};

export function ReserveForm({ accountId }: { accountId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(reserveAccountAction, initialState);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-400"
      >
        Available · Reserve
      </button>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="accountId" value={accountId} />
      <input
        type="text"
        name="purpose"
        placeholder="Purpose (optional)"
        className="w-40 rounded border border-zinc-300 px-1.5 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-800"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-zinc-900 px-2 py-1 text-xs text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {pending ? "Reserving…" : "Reserve (2h)"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-zinc-500 hover:underline"
        >
          Cancel
        </button>
      </div>
      {state.error && <p className="text-xs text-red-600 dark:text-red-400">{state.error}</p>}
    </form>
  );
}
