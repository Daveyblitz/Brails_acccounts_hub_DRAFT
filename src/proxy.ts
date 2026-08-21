import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

// Optimistic only: this reads the session cookie to redirect signed-out
// users before a page even starts rendering. It is NOT the real
// authorization boundary — Next's own guidance is explicit that Proxy
// (renamed from Middleware in v16) must not be relied on for that, since it
// runs on every request including prefetches and shouldn't do database
// work. The real check is requireUser()/requireAdmin() in src/lib/rbac.ts,
// called inside each server action and protected page.
export async function proxy(request: NextRequest) {
  const session = await auth();
  const { pathname } = request.nextUrl;

  if (!session?.user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// Everything requires sign-in except the login page itself and the auth API
// routes NextAuth needs to reach to process a login. The matcher's negative
// lookahead also excludes Next's own static/image assets and favicon.
export const config = {
  matcher: ["/((?!api/auth|login|_next/static|_next/image|favicon.ico).*)"],
};
