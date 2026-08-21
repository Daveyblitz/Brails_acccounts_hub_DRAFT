import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { Role } from "@prisma/client";

// This is the real authorization boundary. proxy.ts only does an optimistic
// cookie-presence check to redirect signed-out users early — Next's own
// guidance is explicit that Proxy must not be the only line of defense.
// Every server action and every data read in this app calls one of these
// functions directly, close to the actual database access.
//
// Wrapped in React's cache() so multiple calls within one request/render
// share a single session lookup instead of re-verifying repeatedly.
export const getSession = cache(async () => auth());

export async function requireUser() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  return session.user;
}

export async function requireRole(role: Role) {
  const user = await requireUser();
  if (user.role !== role) {
    throw new Error(`This action requires the ${role} role.`);
  }
  return user;
}

export async function requireAdmin() {
  return requireRole("ADMIN");
}
