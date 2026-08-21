import { z } from "zod";
import { Capability } from "@prisma/client";

// Shared between the server action (source of truth — forms are reachable by
// direct POST, not just through the UI) and, later, any client-side
// pre-validation. Keeping one schema means the two can't drift.
export const testAccountSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(200),
  accountNumber: z.string().trim().min(1, "Account number is required").max(100),
  accountName: z.string().trim().max(200).optional().or(z.literal("")),
  providerId: z.string().min(1, "Provider is required"),
  countryId: z.string().min(1, "Country is required"),
  currencyId: z.string().min(1, "Currency is required"),
  railId: z.string().min(1, "Rail is required"),
  accountTypeId: z.string().min(1, "Account type is required"),
  capability: z.nativeEnum(Capability),
  funded: z.boolean(),
  disabled: z.boolean(),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type TestAccountInput = z.infer<typeof testAccountSchema>;

const vocabNameSchema = z.string().trim().min(1, "Name is required").max(100);

export const countrySchema = z.object({
  code: z
    .string()
    .trim()
    .length(2, "ISO 3166-1 alpha-2, e.g. NG")
    .transform((s) => s.toUpperCase()),
  name: vocabNameSchema,
});

export const currencySchema = z.object({
  code: z
    .string()
    .trim()
    .length(3, "ISO 4217, e.g. NGN")
    .transform((s) => s.toUpperCase()),
  name: vocabNameSchema,
});

export const providerSchema = z.object({
  name: vocabNameSchema,
  kind: z.enum(["BANK", "PSP", "MOBILE_MONEY", "CARD", "CRYPTO", "OTHER"]),
});

export const railSchema = z.object({ name: vocabNameSchema });
export const accountTypeSchema = z.object({ name: vocabNameSchema });

// FormData renders unchecked checkboxes absent entirely and checked ones as
// the string "on" — this turns that into a real boolean before zod sees it.
export function checkboxValue(formData: FormData, key: string): boolean {
  return formData.get(key) === "on";
}

// zod treats "" as a value on an optional string field, so an empty text
// input would validate but store an empty string instead of null.
export function emptyToUndefined(value: string | undefined): string | undefined {
  return value === "" ? undefined : value;
}
