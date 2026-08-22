import Link from "next/link";
import { getSession } from "@/lib/rbac";
import { signOutAction } from "@/app/session-actions";

export async function TopBar() {
  const session = await getSession();
  if (!session?.user) return null;

  return (
    <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-900">
      <Link href="/" className="font-medium text-zinc-700 dark:text-zinc-300">
        Test Account Hub
      </Link>
      <div className="flex items-center gap-4 text-zinc-600 dark:text-zinc-400">
        <Link href="/help" className="hover:underline">
          User Guide
        </Link>
        <span>
          {session.user.email}
          {session.user.role === "ADMIN" && (
            <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs dark:bg-zinc-800">
              Admin
            </span>
          )}
        </span>
        <form action={signOutAction}>
          <button type="submit" className="hover:underline">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
