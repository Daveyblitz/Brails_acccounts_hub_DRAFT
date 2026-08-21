import { notFound } from "next/navigation";
import { getAccount, listVocab } from "@/lib/accounts";
import { requireAdmin } from "@/lib/rbac";
import { AccountForm } from "../../AccountForm";
import { updateAccountAction } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditAccountPage(
  props: PageProps<"/admin/accounts/[id]/edit">,
) {
  await requireAdmin();
  const { id } = await props.params;
  const [account, vocab] = await Promise.all([getAccount(id), listVocab()]);

  if (!account) notFound();

  const boundAction = updateAccountAction.bind(null, id);

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <h1 className="mb-8 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Edit account
        </h1>
        <AccountForm
          action={boundAction}
          vocab={vocab}
          account={account}
          submitLabel="Save changes"
        />
      </div>
    </div>
  );
}
