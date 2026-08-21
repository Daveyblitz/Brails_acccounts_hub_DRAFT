"use client";

import { useActionState } from "react";
import type { Country, Currency, Provider, Rail, AccountType, TestAccount } from "@prisma/client";
import type { AccountFormState } from "./actions";

type Vocab = {
  providers: Provider[];
  countries: Country[];
  currencies: Currency[];
  rails: Rail[];
  accountTypes: AccountType[];
};

const initialState: AccountFormState = {};

export function AccountForm({
  action,
  vocab,
  account,
  submitLabel,
}: {
  action: (state: AccountFormState, formData: FormData) => Promise<AccountFormState>;
  vocab: Vocab;
  account?: TestAccount;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-5">
      <Field label="Label" name="label" error={state.errors?.label}>
        <input
          type="text"
          name="label"
          defaultValue={account?.label}
          placeholder="GTBank NGN Payout A"
          className={inputClass}
        />
      </Field>

      <Field label="Account number" name="accountNumber" error={state.errors?.accountNumber}>
        <input
          type="text"
          name="accountNumber"
          defaultValue={account?.accountNumber}
          className={`${inputClass} font-mono`}
        />
      </Field>

      <Field label="Account name (optional)" name="accountName" error={state.errors?.accountName}>
        <input
          type="text"
          name="accountName"
          defaultValue={account?.accountName ?? ""}
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Provider" name="providerId" error={state.errors?.providerId}>
          <select name="providerId" defaultValue={account?.providerId} className={inputClass}>
            <option value="">Select…</option>
            {vocab.providers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Country" name="countryId" error={state.errors?.countryId}>
          <select name="countryId" defaultValue={account?.countryId} className={inputClass}>
            <option value="">Select…</option>
            {vocab.countries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Currency" name="currencyId" error={state.errors?.currencyId}>
          <select name="currencyId" defaultValue={account?.currencyId} className={inputClass}>
            <option value="">Select…</option>
            {vocab.currencies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Rail" name="railId" error={state.errors?.railId}>
          <select name="railId" defaultValue={account?.railId} className={inputClass}>
            <option value="">Select…</option>
            {vocab.rails.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Account type" name="accountTypeId" error={state.errors?.accountTypeId}>
          <select name="accountTypeId" defaultValue={account?.accountTypeId} className={inputClass}>
            <option value="">Select…</option>
            {vocab.accountTypes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Capability" name="capability" error={state.errors?.capability}>
          <select name="capability" defaultValue={account?.capability ?? "BOTH"} className={inputClass}>
            <option value="PAYIN">Can receive (payin)</option>
            <option value="PAYOUT">Can send (payout)</option>
            <option value="BOTH">Send & receive</option>
          </select>
        </Field>
      </div>

      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
          <input type="checkbox" name="funded" defaultChecked={account?.funded} />
          Funded
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
          <input type="checkbox" name="disabled" defaultChecked={account?.disabled} />
          Disabled
        </label>
      </div>

      <Field label="Notes (optional)" name="notes" error={state.errors?.notes}>
        <textarea
          name="notes"
          defaultValue={account?.notes ?? ""}
          rows={3}
          placeholder="e.g. webhook testing only"
          className={inputClass}
        />
      </Field>

      {state.message && (
        <p className="text-sm text-red-600 dark:text-red-400" aria-live="polite">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

function Field({
  label,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string[];
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400" aria-live="polite">
          {error.join(", ")}
        </p>
      )}
    </div>
  );
}
