"use client";

import { useState, useTransition } from "react";
import { revealAccountNumberAction } from "@/app/reveal-actions";

type Props = {
  accountId: string;
  maskedNumber: string;
  label: string;
  provider: string;
  country: string;
  currency: string;
  rail: string;
  accountType: string;
  notes: string | null;
};

// The masked number is all this component starts with — the real value only
// exists here after a fetch, and that fetch is what gets audited (see
// src/app/reveal-actions.ts). Revealed state is cached in memory for the
// rest of this page view so toggling visibility or copying again doesn't
// re-fetch or write a second audit row for the same viewing session; a
// fresh page load is a fresh reveal event, which is the granularity that
// actually matters for the audit trail.
export function AccountNumberCell(props: Props) {
  const [revealed, setRevealed] = useState<{ accountNumber: string; accountName: string | null } | null>(
    null,
  );
  const [visible, setVisible] = useState(false);
  const [copyLabel, setCopyLabel] = useState<"number" | "details" | null>(null);
  const [pending, startTransition] = useTransition();

  function ensureRevealed(after: (r: { accountNumber: string; accountName: string | null }) => void) {
    if (revealed) {
      after(revealed);
      return;
    }
    startTransition(async () => {
      const result = await revealAccountNumberAction(props.accountId);
      setRevealed(result);
      after(result);
    });
  }

  function handleToggle() {
    if (visible) {
      setVisible(false);
      return;
    }
    ensureRevealed(() => setVisible(true));
  }

  function handleCopyNumber() {
    ensureRevealed((r) => {
      navigator.clipboard.writeText(r.accountNumber);
      setCopyLabel("number");
      setTimeout(() => setCopyLabel(null), 1500);
    });
  }

  function handleCopyDetails() {
    ensureRevealed((r) => {
      const lines = [
        props.label,
        `Provider: ${props.provider}`,
        `Country: ${props.country}`,
        `Currency: ${props.currency}`,
        `Rail: ${props.rail}`,
        `Type: ${props.accountType}`,
        r.accountName ? `Account name: ${r.accountName}` : null,
        `Account number: ${r.accountNumber}`,
        props.notes ? `Notes: ${props.notes}` : null,
      ].filter(Boolean);
      navigator.clipboard.writeText(lines.join("\n"));
      setCopyLabel("details");
      setTimeout(() => setCopyLabel(null), 1500);
    });
  }

  return (
    <div>
      <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
        {visible && revealed ? revealed.accountNumber : props.maskedNumber}
      </div>
      <div className="mt-1 flex gap-2 text-xs">
        <button
          type="button"
          onClick={handleToggle}
          disabled={pending}
          className="text-zinc-500 hover:underline disabled:opacity-50 dark:text-zinc-400"
        >
          {pending && !visible ? "…" : visible ? "Hide" : "Show"}
        </button>
        <button
          type="button"
          onClick={handleCopyNumber}
          disabled={pending}
          className="text-zinc-500 hover:underline disabled:opacity-50 dark:text-zinc-400"
        >
          {copyLabel === "number" ? "Copied" : "Copy"}
        </button>
        <button
          type="button"
          onClick={handleCopyDetails}
          disabled={pending}
          className="text-zinc-500 hover:underline disabled:opacity-50 dark:text-zinc-400"
        >
          {copyLabel === "details" ? "Copied" : "Copy all"}
        </button>
      </div>
    </div>
  );
}
