"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser, requireAdmin } from "@/lib/rbac";
import { recordAudit } from "@/lib/audit";

export type RequestFormState = { submitted?: boolean; error?: string };

export async function requestAccountAction(
  _prevState: RequestFormState,
  formData: FormData,
): Promise<RequestFormState> {
  const user = await requireUser();

  const description = formData.get("description");
  const filtersSummary = formData.get("filtersSummary");
  if (typeof description !== "string" || !description.trim()) {
    return { error: "Describe what you were looking for." };
  }

  const request = await db.accountRequest.create({
    data: {
      requestedById: user.id,
      requesterEmail: user.email,
      requesterName: user.name,
      description: description.trim(),
      filtersSummary: typeof filtersSummary === "string" && filtersSummary ? filtersSummary : null,
    },
  });

  await recordAudit({
    actor: user,
    action: "CREATE",
    entityType: "AccountRequest",
    entityId: request.id,
    summary: `Requested an account: "${request.description}"`,
  });

  return { submitted: true };
}

export async function resolveRequestAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return;

  const request = await db.accountRequest.update({ where: { id }, data: { resolved: true } });

  await recordAudit({
    actor: admin,
    action: "UPDATE",
    entityType: "AccountRequest",
    entityId: request.id,
    summary: `Resolved account request: "${request.description}"`,
  });

  revalidatePath("/admin/requests");
}
