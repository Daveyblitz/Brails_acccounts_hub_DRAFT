import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { recordAudit } from "@/lib/audit";

// Invite-only email + password. There is no sign-up route — accounts are
// created by an admin (see src/app/admin/users). This is deliberate: the
// question of whether Brails is on Google Workspace, which would make SSO
// the better fit, hasn't been answered yet. Adding a Google provider later
// is one more entry in this `providers` array, not a rewrite — the User
// model, session shape and route protection below are unaffected either way.
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }

        const user = await db.user.findUnique({ where: { email } });
        if (!user || !user.active) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    // Role lives on the JWT so route protection (proxy.ts, server actions)
    // never has to hit the database just to check who's allowed where.
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "ADMIN" | "MEMBER";
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      if (!user.id || !user.email) return;
      await recordAudit({
        actor: { id: user.id, email: user.email },
        action: "SIGN_IN",
        entityType: "User",
        entityId: user.id,
        summary: `${user.email} signed in`,
      });
    },
  },
});
