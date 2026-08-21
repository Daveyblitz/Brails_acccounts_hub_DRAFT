import { verifyAccountAction } from "@/app/verify-actions";
import { freshnessLabel, freshnessLevel } from "@/lib/format";

const COLORS: Record<string, string> = {
  green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  red: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400",
};

export function FreshnessBadge({
  accountId,
  lastVerifiedAt,
  lastVerifiedByName,
}: {
  accountId: string;
  lastVerifiedAt: Date | null;
  lastVerifiedByName: string | null;
}) {
  const level = freshnessLevel(lastVerifiedAt);
  return (
    <div className="mt-1 flex items-center gap-2">
      <span
        title={lastVerifiedByName ? `Last verified by ${lastVerifiedByName}` : undefined}
        className={`rounded-full px-1.5 py-0.5 text-[10px] ${COLORS[level]}`}
      >
        {freshnessLabel(lastVerifiedAt)}
      </span>
      <form action={verifyAccountAction}>
        <input type="hidden" name="accountId" value={accountId} />
        <button type="submit" className="text-[10px] text-zinc-500 hover:underline dark:text-zinc-400">
          This worked
        </button>
      </form>
    </div>
  );
}
