"use server";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/rbac";
import { recordAudit } from "@/lib/audit";

// Any signed-in user can reveal — this isn't an admin-only action, it's the
// core "get the account details I need to run a test" flow. What matters is
// that every reveal is attributable, not that it's restricted to admins.
export async function revealAccountNumberAction(accountId: string) {
  const user = await requireUser();

  const account = await db.testAccount.findUnique({
    where: { id: accountId },
    select: { id: true, label: true, accountNumber: true, accountName: true },
  });
  if (!account) throw new Error("Account not found.");

  await recordAudit({
    actor: user,
    action: "REVEAL",
    entityType: "TestAccount",
    entityId: account.id,
    summary: `Revealed account number for "${account.label}"`,
  });

  return { accountNumber: account.accountNumber, accountName: account.accountName };
}
