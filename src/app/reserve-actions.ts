"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/rbac";
import { recordAudit } from "@/lib/audit";

const RESERVATION_HOURS = 2;

function formatTime(d: Date) {
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export type ReserveFormState = { error?: string };

export async function reserveAccountAction(
  _prevState: ReserveFormState,
  formData: FormData,
): Promise<ReserveFormState> {
  const user = await requireUser();

  const accountId = formData.get("accountId");
  const purpose = formData.get("purpose");
  if (typeof accountId !== "string" || !accountId) {
    return { error: "Missing account." };
  }

  const account = await db.testAccount.findUnique({ where: { id: accountId } });
  if (!account) return { error: "Account not found." };
  if (account.disabled) return { error: "This account is disabled." };

  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESERVATION_HOURS * 60 * 60 * 1000);

  try {
    await db.$transaction(async (tx) => {
      // Lazily close out a reservation that expired but was never
      // explicitly released — this is what makes expiry work without a
      // cron job. If it's still genuinely active, block the new request.
      const existing = await tx.reservation.findFirst({
        where: { accountId, releasedAt: null },
      });
      if (existing) {
        if (existing.expiresAt > now) {
          throw new Error(
            `Already reserved by ${existing.userName} until ${formatTime(existing.expiresAt)}.`,
          );
        }
        await tx.reservation.update({
          where: { id: existing.id },
          data: { releasedAt: existing.expiresAt },
        });
      }

      await tx.reservation.create({
        data: {
          accountId,
          userId: user.id,
          userEmail: user.email,
          userName: user.name,
          purpose: typeof purpose === "string" && purpose.trim() ? purpose.trim() : null,
          expiresAt,
        },
      });
    });
  } catch (e) {
    // The transaction above already covers the common case, but if two
    // requests both pass the "existing" check before either commits, the
    // partial unique index (see schema.prisma) is the real backstop and
    // rejects the second insert — that surfaces here as a P2002.
    if (e instanceof Error && e.message.startsWith("Already reserved")) {
      return { error: e.message };
    }
    if (isUniqueConstraintViolation(e)) {
      return { error: "Someone just reserved this account. Try another." };
    }
    throw e;
  }

  await recordAudit({
    actor: user,
    action: "RESERVE",
    entityType: "TestAccount",
    entityId: accountId,
    summary: `Reserved "${account.label}" until ${formatTime(expiresAt)}`,
  });

  revalidatePath("/");
  return {};
}

export async function releaseReservationAction(formData: FormData) {
  const user = await requireUser();
  const reservationId = formData.get("reservationId");
  if (typeof reservationId !== "string" || !reservationId) return;

  const reservation = await db.reservation.findUnique({
    where: { id: reservationId },
    include: { account: { select: { label: true } } },
  });
  if (!reservation || reservation.releasedAt) return;

  if (reservation.userId !== user.id && user.role !== "ADMIN") {
    throw new Error("Only the person who reserved this account, or an admin, can release it.");
  }

  await db.reservation.update({
    where: { id: reservationId },
    data: { releasedAt: new Date() },
  });

  await recordAudit({
    actor: user,
    action: "RELEASE",
    entityType: "TestAccount",
    entityId: reservation.accountId,
    summary: `Released "${reservation.account.label}"`,
  });

  revalidatePath("/");
}

export async function extendReservationAction(formData: FormData) {
  const user = await requireUser();
  const reservationId = formData.get("reservationId");
  if (typeof reservationId !== "string" || !reservationId) return;

  const reservation = await db.reservation.findUnique({
    where: { id: reservationId },
    include: { account: { select: { label: true } } },
  });
  if (!reservation || reservation.releasedAt) return;

  if (reservation.userId !== user.id && user.role !== "ADMIN") {
    throw new Error("Only the person who reserved this account, or an admin, can extend it.");
  }

  const newExpiresAt = new Date(Date.now() + RESERVATION_HOURS * 60 * 60 * 1000);
  await db.reservation.update({
    where: { id: reservationId },
    data: { expiresAt: newExpiresAt },
  });

  await recordAudit({
    actor: user,
    action: "EXTEND",
    entityType: "TestAccount",
    entityId: reservation.accountId,
    summary: `Extended "${reservation.account.label}" to ${formatTime(newExpiresAt)}`,
  });

  revalidatePath("/");
}

function isUniqueConstraintViolation(e: unknown): boolean {
  return (
    typeof e === "object" &&
    e !== null &&
    "code" in e &&
    (e as { code?: string }).code === "P2002"
  );
}
