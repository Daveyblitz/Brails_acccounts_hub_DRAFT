import Link from "next/link";
import { requireUser } from "@/lib/rbac";

export const dynamic = "force-dynamic";

const TOC: { id: string; label: string; admin: boolean }[] = [
  { id: "searching", label: "Searching & filtering", admin: false },
  { id: "status", label: "Account status & freshness", admin: false },
  { id: "reveal", label: "Viewing & copying account numbers", admin: false },
  { id: "reserving", label: "Reserving an account", admin: false },
  { id: "verifying", label: "Verifying an account", admin: false },
  { id: "requesting", label: "Requesting an account", admin: false },
  { id: "admin-accounts", label: "Admin: managing accounts", admin: true },
  { id: "admin-vocab", label: "Admin: managing vocabulary", admin: true },
  { id: "admin-import", label: "Admin: CSV import", admin: true },
  { id: "admin-requests", label: "Admin: account requests", admin: true },
  { id: "audit", label: "Everything is audited", admin: false },
];

export default async function HelpPage() {
  const user = await requireUser();

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto w-full max-w-3xl px-6 py-10">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          User Guide
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          What Test Account Hub is for, and how to use each part of it.
        </p>

        <nav className="mt-6 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Jump to
          </p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {TOC.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="text-sm text-zinc-700 hover:underline dark:text-zinc-300"
                >
                  {item.label}
                  {item.admin && (
                    <span className="ml-1.5 rounded-full bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      Admin
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-8 space-y-10">
          <Section id="searching" title="Searching & filtering">
            <p>
              The home page lists every test account. Type in the search box to match against
              an account&apos;s label, its account holder name, or its notes — never the account
              number itself, since that stays masked.
            </p>
            <p>
              Filters narrow the list by provider, country, currency, payment rail, account
              type, capability, funded status, and whether disabled accounts should show. A
              <strong> capability</strong> filter for &ldquo;can receive&rdquo; also includes
              accounts marked &ldquo;send &amp; receive&rdquo; — a BOTH-capability account
              satisfies either direction, so it isn&apos;t excluded by asking for one specific
              direction.
            </p>
            <p>
              Every filter combination is a real URL, so a filtered view can be bookmarked or
              shared directly — &ldquo;here&apos;s the link for NGN payout accounts&rdquo;
              works.
            </p>
          </Section>

          <Section id="status" title="Account status & freshness">
            <p>
              Each account shows one of three states: <strong>Available</strong>,{" "}
              <strong>Reserved</strong> (with who reserved it and until when), or{" "}
              <strong>Disabled</strong> (an admin has taken it out of rotation — it won&apos;t
              appear in a normal search, only if you explicitly include disabled accounts in
              the status filter).
            </p>
            <p>
              A small colored badge shows how recently an account was last verified as working:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium text-emerald-700 dark:text-emerald-400">Green</span>{" "}
                — verified within the last 30 days.
              </li>
              <li>
                <span className="font-medium text-amber-700 dark:text-amber-400">Amber</span> —
                verified 30–90 days ago. Worth double-checking before relying on it for
                something important.
              </li>
              <li>
                <span className="font-medium text-red-700 dark:text-red-400">Red</span> — not
                verified in over 90 days, or never. Treat with caution — it may no longer work.
              </li>
            </ul>
            <p>
              This is what stops the hub from quietly turning back into the same stale list of
              accounts it replaced — see{" "}
              <Link href="#verifying" className="underline">
                Verifying an account
              </Link>
              .
            </p>
          </Section>

          <Section id="reveal" title="Viewing & copying account numbers">
            <p>
              Account numbers are masked everywhere by default (<code>••••1234</code>). Click{" "}
              <strong>Show</strong> to reveal the real value, or <strong>Copy</strong> to copy it
              straight to your clipboard without displaying it on screen. Both are logged —
              revealing an account number is treated as a real action, not a passive read, since
              this system holds details for a payments company.
            </p>
          </Section>

          <Section id="reserving" title="Reserving an account">
            <p>
              If you&apos;re about to run a test, reserve the account first so nobody else picks
              the same one mid-test. Click <strong>Reserve</strong>, optionally note what
              you&apos;re using it for, and it&apos;s yours for 2 hours. Extend it if you need
              more time, or release it as soon as you&apos;re done so it&apos;s free for the
              next person.
            </p>
            <p>
              If you forget to release it, the reservation simply expires after 2 hours and the
              account becomes available again on its own — no one needs to clean up after you.
              Only you or an admin can release or extend a reservation you hold.
            </p>
          </Section>

          <Section id="verifying" title="Verifying an account">
            <p>
              After successfully testing with an account, click{" "}
              <strong>This worked</strong>. That&apos;s it — it resets the freshness badge and
              records that you confirmed it&apos;s still functioning. Takes two seconds and
              saves the next person from finding out the hard way that an account stopped
              working.
            </p>
          </Section>

          <Section id="requesting" title="Requesting an account">
            <p>
              If a search comes up empty — no account matches what you need — there&apos;s a
              prompt to request one instead of giving up and asking around separately. Describe
              what you were looking for; your active filters are included automatically so
              whoever picks it up knows exactly what was missing. An admin will add a matching
              account and mark the request resolved.
            </p>
          </Section>

          <Section id="admin-accounts" title="Admin: managing accounts" admin>
            <p>
              Under <strong>Manage accounts</strong>, admins can add, edit, and disable test
              accounts one at a time. Disabling an account (rather than deleting it) keeps its
              history intact — deleting is only possible if nothing in the system still
              references it.
            </p>
          </Section>

          <Section id="admin-vocab" title="Admin: managing vocabulary" admin>
            <p>
              Providers, countries, currencies, payment rails, and account types are managed
              lists, not free text typed into the account form. This is deliberate — it&apos;s
              what stops &ldquo;GTBank&rdquo; and &ldquo;GT Bank&rdquo; from silently becoming
              two different filter values. Under <strong>Manage vocabulary</strong>, admins can
              add a new value; existing values can&apos;t be renamed or deleted from the UI (if
              one was entered wrong, that needs a direct database fix, not a UI shortcut).
            </p>
          </Section>

          <Section id="admin-import" title="Admin: CSV import" admin>
            <p>
              For migrating an existing spreadsheet, <strong>Import accounts from CSV</strong>{" "}
              accepts a CSV file and creates accounts from it. Rows are processed independently,
              so one bad row doesn&apos;t block the rest — the import page shows the exact
              column format and the full set of rules (which fields must already exist in
              vocabulary versus which get created automatically) before you upload anything. See{" "}
              <Link href="/admin/import" className="underline">
                the import page
              </Link>{" "}
              for the details.
            </p>
          </Section>

          <Section id="admin-requests" title="Admin: account requests" admin>
            <p>
              <strong>Requests</strong> lists every &ldquo;I couldn&apos;t find an account for
              this&rdquo; submission, oldest first, with a badge in the nav showing how many are
              still open. Add a matching account, then mark the request resolved so it drops off
              the open list.
            </p>
          </Section>

          <Section id="audit" title="Everything is audited">
            <p>
              Creating, editing, or disabling an account; revealing an account number; reserving,
              extending, or releasing a reservation; verifying an account; signing in — all of it
              is recorded, including who did it and when. This system holds real payment testing
              data for the company, so that trail exists on purpose, not as an afterthought.
            </p>
          </Section>
        </div>

        <p className="mt-10 text-xs text-zinc-500 dark:text-zinc-500">
          Signed in as {user.email}. Something missing from this page? Ask whoever maintains the
          app to add it.
        </p>
      </div>
    </div>
  );
}

function Section({
  id,
  title,
  admin,
  children,
}: {
  id: string;
  title: string;
  admin?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {title}
        {admin && (
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            Admin
          </span>
        )}
      </h2>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
        {children}
      </div>
    </section>
  );
}
