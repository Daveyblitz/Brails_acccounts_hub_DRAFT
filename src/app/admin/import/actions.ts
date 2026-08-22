"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/rbac";
import { recordAudit } from "@/lib/audit";
import { importAccountsCsv, type RowResult } from "@/lib/csv-import";

export type ImportFormState = { results?: RowResult[]; fileError?: string };

export async function importCsvAction(
  _prevState: ImportFormState,
  formData: FormData,
): Promise<ImportFormState> {
  const admin = await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { fileError: "Choose a CSV file first." };
  }

  const text = await file.text();
  const results = await importAccountsCsv(text);

  // One CREATE entry per account, same as creating them one at a time
  // through the admin form — the audit trail shouldn't read differently
  // just because these arrived via CSV.
  const created = results.filter((r) => r.status === "created");
  for (const r of created) {
    await recordAudit({
      actor: admin,
      action: "CREATE",
      entityType: "TestAccount",
      summary: `Imported account "${r.label}" from CSV`,
    });
  }

  if (created.length > 0) {
    revalidatePath("/");
    revalidatePath("/admin/accounts");
  }

  return { results };
}
