import Link from "next/link";
import { listVocab } from "@/lib/accounts";
import { requireAdmin } from "@/lib/rbac";
import {
  addAccountTypeAction,
  addCountryAction,
  addCurrencyAction,
  addProviderAction,
  addRailAction,
} from "./actions";
import { VocabForm, smallInputClass } from "./VocabForm";

export const dynamic = "force-dynamic";

export default async function VocabPage() {
  await requireAdmin();
  const vocab = await listVocab();

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto w-full max-w-4xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Manage vocabulary
          </h1>
          <Link
            href="/admin/accounts"
            className="text-sm font-medium text-zinc-700 hover:underline dark:text-zinc-300"
          >
            Back to accounts
          </Link>
        </div>

        <p className="mb-8 text-sm text-zinc-600 dark:text-zinc-400">
          These are the controlled lists every account is filtered by. Add new
          values here rather than typing free text on an account — that&apos;s
          what keeps search reliable as the list grows.
        </p>

        <div className="flex flex-col gap-8">
          <Section title="Providers" items={vocab.providers.map((p) => `${p.name} (${p.kind})`)}>
            <VocabForm action={addProviderAction}>
              <input name="name" placeholder="Name, e.g. GTBank" className={smallInputClass} required />
              <select name="kind" className={smallInputClass} defaultValue="BANK">
                <option value="BANK">Bank</option>
                <option value="PSP">PSP</option>
                <option value="MOBILE_MONEY">Mobile money</option>
                <option value="CARD">Card</option>
                <option value="CRYPTO">Crypto</option>
                <option value="OTHER">Other</option>
              </select>
            </VocabForm>
          </Section>

          <Section title="Countries" items={vocab.countries.map((c) => `${c.code} — ${c.name}`)}>
            <VocabForm action={addCountryAction}>
              <input name="code" placeholder="NG" maxLength={2} className={`${smallInputClass} w-16`} required />
              <input name="name" placeholder="Nigeria" className={smallInputClass} required />
            </VocabForm>
          </Section>

          <Section title="Currencies" items={vocab.currencies.map((c) => `${c.code} — ${c.name}`)}>
            <VocabForm action={addCurrencyAction}>
              <input name="code" placeholder="NGN" maxLength={3} className={`${smallInputClass} w-16`} required />
              <input name="name" placeholder="Nigerian Naira" className={smallInputClass} required />
            </VocabForm>
          </Section>

          <Section title="Rails" items={vocab.rails.map((r) => r.name)}>
            <VocabForm action={addRailAction}>
              <input name="name" placeholder="e.g. SEPA" className={smallInputClass} required />
            </VocabForm>
          </Section>

          <Section title="Account types" items={vocab.accountTypes.map((t) => t.name)}>
            <VocabForm action={addAccountTypeAction}>
              <input name="name" placeholder="e.g. Merchant Account" className={smallInputClass} required />
            </VocabForm>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  items,
  children,
}: {
  title: string;
  items: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h2>
      <div className="mb-4 flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
          >
            {item}
          </span>
        ))}
      </div>
      {children}
    </div>
  );
}
