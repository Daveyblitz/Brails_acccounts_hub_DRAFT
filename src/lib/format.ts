/**
 * Account numbers are masked everywhere by default. Revealing one becomes an
 * audited action in a later slice, so the unmasked value should only ever
 * reach the client through the dedicated reveal route.
 */
export function maskAccountNumber(accountNumber: string): string {
  const visible = 4;
  if (accountNumber.length <= visible) return "•".repeat(accountNumber.length);
  return "•".repeat(accountNumber.length - visible) + accountNumber.slice(-visible);
}

const CAPABILITY_LABELS: Record<string, string> = {
  PAYIN: "Can receive",
  PAYOUT: "Can send",
  BOTH: "Send & receive",
};

export function capabilityLabel(capability: string): string {
  return CAPABILITY_LABELS[capability] ?? capability;
}

export type FreshnessLevel = "green" | "amber" | "red";

// Green under 30 days, amber 30-90, red past 90 or never verified. This is
// the feature that stops the hub silently accumulating dead accounts and
// rotting into the same stale reference document it replaced — verifying
// isn't optional polish, it's what makes "reserved and shown as available"
// actually trustworthy.
export function freshnessLevel(lastVerifiedAt: Date | null): FreshnessLevel {
  if (!lastVerifiedAt) return "red";
  const days = (Date.now() - lastVerifiedAt.getTime()) / (1000 * 60 * 60 * 24);
  if (days < 30) return "green";
  if (days < 90) return "amber";
  return "red";
}

export function freshnessLabel(lastVerifiedAt: Date | null): string {
  if (!lastVerifiedAt) return "Never verified";
  const days = Math.floor((Date.now() - lastVerifiedAt.getTime()) / (1000 * 60 * 60 * 24));
  if (days === 0) return "Verified today";
  if (days === 1) return "Verified 1 day ago";
  return `Verified ${days} days ago`;
}

// Single source of truth for displaying a reservation time — used both in
// UI badges and in the audit-log summary text they're generated alongside,
// so the two can never silently drift apart.
export function formatTime(d: Date): string {
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
