"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  accountTypeSchema,
  countrySchema,
  currencySchema,
  providerSchema,
  railSchema,
} from "@/lib/validation";
import { requireAdmin } from "@/lib/rbac";
import { recordAudit } from "@/lib/audit";
import { isUniqueConstraintViolation } from "@/lib/prisma-errors";

export type VocabFormState = { message?: string };

// Add-only by design. Renaming risks silently reclassifying every account
// that references the value; deleting is blocked anyway by the Restrict
// foreign keys on TestAccount. If a value was entered wrong, editing it
// directly in the database is the correct escape hatch, not a UI shortcut.

function afterVocabWrite() {
  revalidatePath("/admin/vocab");
  revalidatePath("/admin/accounts/new");
}

export async function addCountryAction(
  _prev: VocabFormState,
  formData: FormData,
): Promise<VocabFormState> {
  const admin = await requireAdmin();

  const parsed = countrySchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  let country;
  try {
    country = await db.country.create({ data: parsed.data });
  } catch (e) {
    if (!isUniqueConstraintViolation(e)) throw e;
    return { message: "A country with that code or name already exists." };
  }
  await recordAudit({
    actor: admin,
    action: "CREATE",
    entityType: "Country",
    entityId: country.id,
    summary: `Added country "${country.name}" (${country.code})`,
  });
  afterVocabWrite();
  return {};
}

export async function addCurrencyAction(
  _prev: VocabFormState,
  formData: FormData,
): Promise<VocabFormState> {
  const admin = await requireAdmin();

  const parsed = currencySchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  let currency;
  try {
    currency = await db.currency.create({ data: parsed.data });
  } catch (e) {
    if (!isUniqueConstraintViolation(e)) throw e;
    return { message: "A currency with that code already exists." };
  }
  await recordAudit({
    actor: admin,
    action: "CREATE",
    entityType: "Currency",
    entityId: currency.id,
    summary: `Added currency "${currency.name}" (${currency.code})`,
  });
  afterVocabWrite();
  return {};
}

export async function addProviderAction(
  _prev: VocabFormState,
  formData: FormData,
): Promise<VocabFormState> {
  const admin = await requireAdmin();

  const parsed = providerSchema.safeParse({
    name: formData.get("name"),
    kind: formData.get("kind"),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  let provider;
  try {
    provider = await db.provider.create({ data: parsed.data });
  } catch (e) {
    if (!isUniqueConstraintViolation(e)) throw e;
    return { message: "A provider with that name already exists." };
  }
  await recordAudit({
    actor: admin,
    action: "CREATE",
    entityType: "Provider",
    entityId: provider.id,
    summary: `Added provider "${provider.name}"`,
  });
  afterVocabWrite();
  return {};
}

export async function addRailAction(
  _prev: VocabFormState,
  formData: FormData,
): Promise<VocabFormState> {
  const admin = await requireAdmin();

  const parsed = railSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  let rail;
  try {
    rail = await db.rail.create({ data: parsed.data });
  } catch (e) {
    if (!isUniqueConstraintViolation(e)) throw e;
    return { message: "A rail with that name already exists." };
  }
  await recordAudit({
    actor: admin,
    action: "CREATE",
    entityType: "Rail",
    entityId: rail.id,
    summary: `Added rail "${rail.name}"`,
  });
  afterVocabWrite();
  return {};
}

export async function addAccountTypeAction(
  _prev: VocabFormState,
  formData: FormData,
): Promise<VocabFormState> {
  const admin = await requireAdmin();

  const parsed = accountTypeSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  let accountType;
  try {
    accountType = await db.accountType.create({ data: parsed.data });
  } catch (e) {
    if (!isUniqueConstraintViolation(e)) throw e;
    return { message: "An account type with that name already exists." };
  }
  await recordAudit({
    actor: admin,
    action: "CREATE",
    entityType: "AccountType",
    entityId: accountType.id,
    summary: `Added account type "${accountType.name}"`,
  });
  afterVocabWrite();
  return {};
}
