"use client";

import { useActionState } from "react";
import { importCsvAction, type ImportFormState } from "./actions";

const initialState: ImportFormState = {};

export function ImportForm() {
  const [state, formAction, pending] = useActionState(importCsvAction, initialState);

  const created = state.results?.filter((r) => r.status === "created") ?? [];
  const errors = state.results?.filter((r) => r.status === "error") ?? [];

  return (
    <div className="max-w-2xl">
      <form action={formAction} className="flex flex-col gap-3">
        <input
          type="file"
          name="file"
          accept=".csv,text/csv"
          required
          className="text-sm file:mr-3 file:rounded-md file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white dark:file:bg-zinc-100 dark:file:text-zinc-900"
        />
        {state.fileError && (
          <p className="text-sm text-red-600 dark:text-red-400">{state.fileError}</p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {pending ? "Importing…" : "Import"}
        </button>
      </form>

      {state.results && (
        <div className="mt-8">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {created.length} imported, {errors.length} failed
          </p>

          {created.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm text-emerald-700 dark:text-emerald-400">
              {created.map((r, i) => (
                <li key={i}>
                  Row {r.row}: {r.label}
                </li>
              ))}
            </ul>
          )}

          {errors.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm text-red-600 dark:text-red-400">
              {errors.map((r, i) => (
                <li key={i}>
                  Row {r.row} ({r.label}): {r.error}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
