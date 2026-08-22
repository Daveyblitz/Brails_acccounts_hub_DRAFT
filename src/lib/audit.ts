import { db } from "@/lib/db";
import type { AuditAction } from "@prisma/client";

type Actor = { id: string; email: string };

// The single write path for audit rows. Every mutation and every reveal of
// an unmasked account number goes through this, so there is exactly one
// place that decides what an audit entry looks like.
export async function recordAudit(params: {
  actor: Actor;
  action: AuditAction;
  entityType: string;
  entityId?: string;
  summary: string;
}) {
  await db.auditLog.create({
    data: {
      actorId: params.actor.id,
      actorEmail: params.actor.email,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      summary: params.summary,
    },
  });
}

// Same write path as recordAudit, batched — for bulk operations (CSV import)
// that would otherwise cost one round trip per row. Still the only two
// places db.auditLog.create/createMany appear in the codebase.
export async function recordAuditBatch(
  entries: {
    actor: Actor;
    action: AuditAction;
    entityType: string;
    entityId?: string;
    summary: string;
  }[],
) {
  if (entries.length === 0) return;
  await db.auditLog.createMany({
    data: entries.map((params) => ({
      actorId: params.actor.id,
      actorEmail: params.actor.email,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      summary: params.summary,
    })),
  });
}
