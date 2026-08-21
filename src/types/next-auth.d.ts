import { Role } from "@prisma/client";

declare module "next-auth" {
  // Declared explicitly rather than intersected with DefaultSession["user"]:
  // the default type allows email to be null/undefined because NextAuth
  // supports OAuth providers that don't guarantee one. This app only has a
  // Credentials provider (see src/lib/auth.ts authorize()), which always
  // sets email from the User table's non-nullable column — so every real
  // session here does have one, and the type should say so.
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: Role;
    };
  }

  interface User {
    role: Role;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
  }
}
