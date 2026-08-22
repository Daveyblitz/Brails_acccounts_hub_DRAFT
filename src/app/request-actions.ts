"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser, requireAdmin } from "@/lib/rbac";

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

  await db.accountRequest.create({
    data: {
      requestedById: user.id,
      requesterEmail: user.email,
      requesterName: user.name,
      description: description.trim(),
      filtersSummary: typeof filtersSummary === "string" && filtersSummary ? filtersSummary : null,
    },
  });

  return { submitted: true };
}

export async function resolveRequestAction(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return;

  await db.accountRequest.update({ where: { id }, data: { resolved: true } });
  revalidatePath("/admin/requests");
}
