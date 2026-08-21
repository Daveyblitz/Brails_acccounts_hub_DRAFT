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
