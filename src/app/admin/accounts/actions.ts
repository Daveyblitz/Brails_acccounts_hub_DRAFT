"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  checkboxValue,
  emptyToUndefined,
  testAccountSchema,
} from "@/lib/validation";
import { createAccount, deleteAccount, updateAccount } from "@/lib/accounts";
import { requireAdmin } from "@/lib/rbac";
import { recordAudit } from "@/lib/audit";

export type AccountFormState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
};

function parseAccountForm(formData: FormData) {
  return testAccountSchema.safeParse({
    label: formData.get("label"),
    accountNumber: formData.get("accountNumber"),
    accountName: emptyToUndefined(formData.get("accountName") as string),
    providerId: formData.get("providerId"),
    countryId: formData.get("countryId"),
    currencyId: formData.get("currencyId"),
    railId: formData.get("railId"),
    accountTypeId: formData.get("accountTypeId"),
    capability: formData.get("capability"),
    funded: checkboxValue(formData, "funded"),
    disabled: checkboxValue(formData, "disabled"),
    notes: emptyToUndefined(formData.get("notes") as string),
  });
}

export async function createAccountAction(
  _prevState: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const admin = await requireAdmin();

  const validated = parseAccountForm(formData);
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const account = await createAccount(validated.data);
  await recordAudit({
    actor: admin,
    action: "CREATE",
    entityType: "TestAccount",
    entityId: account.id,
    summary: `Created account "${account.label}"`,
  });

  revalidatePath("/");
  revalidatePath("/admin/accounts");
  redirect("/admin/accounts");
}

export async function updateAccountAction(
  id: string,
  _prevState: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const admin = await requireAdmin();

  const validated = parseAccountForm(formData);
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const account = await updateAccount(id, validated.data);
  await recordAudit({
    actor: admin,
    action: "UPDATE",
    entityType: "TestAccount",
    entityId: account.id,
    summary: `Updated account "${account.label}"`,
  });

  revalidatePath("/");
  revalidatePath("/admin/accounts");
  redirect("/admin/accounts");
}

export async function deleteAccountAction(formData: FormData) {
  const admin = await requireAdmin();

  const id = formData.get("id");
  if (typeof id !== "string" || !id) return;

  const account = await deleteAccount(id);
  await recordAudit({
    actor: admin,
    action: "DELETE",
    entityType: "TestAccount",
    entityId: id,
    summary: `Deleted account "${account.label}"`,
  });

  revalidatePath("/");
  revalidatePath("/admin/accounts");
}
