import { releaseReservationAction, extendReservationAction } from "@/app/reserve-actions";
import { ReserveForm } from "@/components/ReserveForm";

type Reservation = {
  id: string;
  userId: string | null;
  userName: string;
  purpose: string | null;
  expiresAt: Date;
};

type CurrentUser = { id: string; role: "ADMIN" | "MEMBER" };

function formatTime(d: Date) {
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function AccountStatusCell({
  accountId,
  disabled,
  reservation,
  currentUser,
}: {
  accountId: string;
  disabled: boolean;
  reservation: Reservation | undefined;
  currentUser: CurrentUser;
}) {
  if (disabled) {
    return (
      <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
        Disabled
      </span>
    );
  }

  if (reservation) {
    const canManage = reservation.userId === currentUser.id || currentUser.role === "ADMIN";
    return (
      <div>
        <span className="rounded-full bg-amber-50 px-2 py-1 text-xs text-amber-700 dark:bg-amber-950 dark:text-amber-400">
          Reserved by {reservation.userName} until {formatTime(reservation.expiresAt)}
        </span>
        {reservation.purpose && (
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {reservation.purpose}
          </div>
        )}
        {canManage && (
          <div className="mt-1 flex gap-2 text-xs">
            <form action={extendReservationAction}>
              <input type="hidden" name="reservationId" value={reservation.id} />
              <button type="submit" className="text-zinc-500 hover:underline dark:text-zinc-400">
                Extend
              </button>
            </form>
            <form action={releaseReservationAction}>
              <input type="hidden" name="reservationId" value={reservation.id} />
              <button type="submit" className="text-zinc-500 hover:underline dark:text-zinc-400">
                Release
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  return <ReserveForm accountId={accountId} />;
}
