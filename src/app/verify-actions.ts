"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/rbac";
import { recordAudit } from "@/lib/audit";

// Any signed-in user can verify — same reasoning as reveal and reserve.
// This is the "this worked" self-serve signal, not an admin gate.
export async function verifyAccountAction(formData: FormData) {
  const user = await requireUser();
  const accountId = formData.get("accountId");
  if (typeof accountId !== "string" || !accountId) return;

  const existing = await db.testAccount.findUnique({ where: { id: accountId } });
  // A concurrently-deleted account is a stale-page no-op, not an error to
  // surface — matches how release/extend treat a reservation that's already
  // gone (src/app/reserve-actions.ts).
  if (!existing) return;

  const account = await db.testAccount.update({
    where: { id: accountId },
    data: {
      lastVerifiedAt: new Date(),
      lastVerifiedById: user.id,
      lastVerifiedByName: user.name,
    },
  });

  await recordAudit({
    actor: user,
    action: "VERIFY",
    entityType: "TestAccount",
    entityId: accountId,
    summary: `Verified "${account.label}" still works`,
  });

  revalidatePath("/");
}
