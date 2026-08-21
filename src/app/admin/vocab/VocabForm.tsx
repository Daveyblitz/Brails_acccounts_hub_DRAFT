"use client";

import { useActionState } from "react";
import type { VocabFormState } from "./actions";

const initialState: VocabFormState = {};

export function VocabForm({
  action,
  children,
}: {
  action: (state: VocabFormState, formData: FormData) => Promise<VocabFormState>;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      {children}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "Adding…" : "Add"}
      </button>
      {state.message && (
        <p className="w-full text-xs text-red-600 dark:text-red-400" aria-live="polite">
          {state.message}
        </p>
      )}
    </form>
  );
}

export const smallInputClass =
  "rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";
