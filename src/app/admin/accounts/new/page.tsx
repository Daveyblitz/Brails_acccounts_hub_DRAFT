import { listVocab } from "@/lib/accounts";
import { requireAdmin } from "@/lib/rbac";
import { AccountForm } from "../AccountForm";
import { createAccountAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewAccountPage() {
  await requireAdmin();
  const vocab = await listVocab();

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <h1 className="mb-8 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Add account
        </h1>
        <AccountForm action={createAccountAction} vocab={vocab} submitLabel="Create account" />
      </div>
    </div>
  );
}
